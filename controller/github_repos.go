package controller

import (
	"bytes"
	"encoding/json"
	"fmt"
	"io"
	"net/http"
	"strconv"
	"time"

	"github.com/QuantumNous/new-api/common"
	"github.com/QuantumNous/new-api/model"

	"github.com/gin-gonic/gin"
)

func GitHubRepOAuthRedirect(c *gin.Context) {
	userId := c.GetInt("id")
	state := fmt.Sprintf("gh_repo_%d_%d", userId, time.Now().UnixNano())

	redirectURL := fmt.Sprintf(
		"https://github.com/login/oauth/authorize?client_id=%s&redirect_uri=https://%s/api/oauth/github/repos/callback&scope=repo&state=%s",
		common.GitHubRepoClientId,
		c.Request.Host,
		state,
	)
	common.ApiSuccess(c, gin.H{"redirect_url": redirectURL})
}

func GitHubRepOAuthCallback(c *gin.Context) {
	state := c.Query("state")
	code := c.Query("code")
	
	// 用 code 换 token
	bodyData := []byte(fmt.Sprintf(`{"client_id":"%s","client_secret":"%s","code":"%s"}`, common.GitHubRepoClientId, common.GitHubRepoClientSecret, code))
	req, _ := http.NewRequest("POST", "https://github.com/login/oauth/access_token", bytes.NewBuffer(bodyData))
	req.Header.Set("Content-Type", "application/json")
	req.Header.Set("Accept", "application/json")
	client := &http.Client{Timeout: 15 * time.Second}
	resp, err := client.Do(req)
	if err != nil {
		c.Redirect(http.StatusFound, "/sites/static?error=token_exchange_failed")
		return
	}
	defer resp.Body.Close()
	body, _ := io.ReadAll(resp.Body)
	var oauthResp struct {
		AccessToken string `json:"access_token"`
		Error       string `json:"error"`
	}
	json.Unmarshal(body, &oauthResp)
	common.SysLog("github oauth response body: " + string(body))
	if oauthResp.Error != "" || oauthResp.AccessToken == "" {
		common.SysLog("github oauth error: " + oauthResp.Error + " access_token empty: " + fmt.Sprint(oauthResp.AccessToken == ""))
		c.Redirect(http.StatusFound, "/sites/static?error="+oauthResp.Error)
		return
	}

	// 从 state 解析用户 ID
	var userId int
	fmt.Sscanf(state, "gh_repo_%d_", &userId)
	if userId == 0 {
		c.Redirect(http.StatusFound, "/sites/static?error=invalid_user")
		return
	}

	// 存到数据库 options 表（避免操作 session 影响登录）
	model.DB.Where("key = ?", "github_repo_token_"+fmt.Sprint(userId)).Delete(&model.Option{})
	model.DB.Create(&model.Option{Key: "github_repo_token_" + fmt.Sprint(userId), Value: oauthResp.AccessToken})
	
	c.Redirect(http.StatusFound, "/sites/static")
}
func GetMyGitHubRepos(c *gin.Context) {
	userId := c.GetInt("id")
	var opt model.Option
	if err := model.DB.Where("key = ?", "github_repo_token_"+fmt.Sprint(userId)).First(&opt).Error; err != nil {
		common.ApiError(c, fmt.Errorf("请先绑定 GitHub 账号"))
		return
	}
	token := opt.Value
	req, _ := http.NewRequest("GET", "https://api.github.com/user/repos?per_page=100&sort=updated&type=owner", nil)
	req.Header.Set("Accept", "application/vnd.github.v3+json")
	req.Header.Set("Authorization", "Bearer "+token)
	client := http.Client{Timeout: 15 * time.Second}
	resp, err := client.Do(req)
	if err != nil {
		common.ApiError(c, fmt.Errorf("获取仓库失败"))
		return
	}
	defer resp.Body.Close()

	body, _ := io.ReadAll(resp.Body)
	var repos []map[string]interface{}
	json.Unmarshal(body, &repos)

	type RepoInfo struct {
		FullName      string `json:"full_name"`
		Name          string `json:"name"`
		Private       bool   `json:"private"`
		DefaultBranch string `json:"default_branch"`
	}
	var result []RepoInfo
	for _, r := range repos {
		if fullName, _ := r["full_name"].(string); fullName != "" {
			name, _ := r["name"].(string)
			private, _ := r["private"].(bool)
			db, _ := r["default_branch"].(string)
			result = append(result, RepoInfo{FullName: fullName, Name: name, Private: private, DefaultBranch: db})
		}
	}
	common.ApiSuccess(c, result)
}

func GitHubRepOAuthStatus(c *gin.Context) {
	userId := c.GetInt("id")
	var count int64
	model.DB.Model(&model.Option{}).Where("key = ?", "github_repo_token_"+fmt.Sprint(userId)).Count(&count)
	common.ApiSuccess(c, gin.H{"bound": count > 0})
}

func GetServiceRepoBinding(c *gin.Context) {
	serviceId, _ := strconv.Atoi(c.Param("id"))
	svc, err := model.GetRepoBindingByServiceId(serviceId)
	if err != nil {
		common.ApiSuccess(c, nil)
		return
	}
	common.ApiSuccess(c, svc)
}

func BindServiceRepo(c *gin.Context) {
	serviceId, _ := strconv.Atoi(c.Param("id"))
	userId := c.GetInt("id")
	var req struct {
		Repo         string `json:"repo"`
		Branch       string `json:"branch"`
		ArtifactName string `json:"artifact_name"`
	}
	if err := c.ShouldBindJSON(&req); err != nil || req.Repo == "" {
		common.ApiError(c, fmt.Errorf("参数不完整"))
		return
	}
	var svc model.StaticService
	if err := model.DB.Where("id = ? AND user_id = ?", serviceId, userId).First(&svc).Error; err != nil {
		common.ApiError(c, fmt.Errorf("服务不存在"))
		return
	}
	model.DeleteRepoBinding(serviceId)
	b, err := model.CreateRepoBinding(userId, serviceId, req.Repo, req.Branch, "", req.ArtifactName)
	if err != nil {
		common.ApiError(c, err)
		return
	}
	common.ApiSuccess(c, b)
}

func UnbindServiceRepo(c *gin.Context) {
	serviceId, _ := strconv.Atoi(c.Param("id"))
	if err := model.DeleteRepoBinding(serviceId); err != nil {
		common.ApiError(c, err)
		return
	}
	common.ApiSuccess(c, nil)
}
