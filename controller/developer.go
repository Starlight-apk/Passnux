package controller

import (
	"crypto/sha256"
	"encoding/json"
	"fmt"
	"math/rand"
	"net/http"
	"strconv"
	"time"

	"github.com/QuantumNous/new-api/common"
	"github.com/QuantumNous/new-api/i18n"
	"github.com/QuantumNous/new-api/model"

	"github.com/gin-contrib/sessions"
	"github.com/gin-gonic/gin"
)

// GetDeveloperChallenge 获取挑战初始数据（方向选择、题目、AI提示词）
func GetDeveloperChallenge(c *gin.Context) {
	role := c.Query("role")
	if role != "frontend" && role != "backend" {
		common.ApiError(c, fmt.Errorf("invalid role"))
		return
	}

	questions, err := model.GetDeveloperQuestions(role)
	if err != nil {
		common.ApiError(c, err)
		return
	}

	prompts, err := model.GetDeveloperAIPrompts()
	if err != nil {
		common.ApiError(c, err)
		return
	}

	// 随机选5题
	rand.Shuffle(len(questions), func(i, j int) { questions[i], questions[j] = questions[j], questions[i] })
	if len(questions) > 5 {
		questions = questions[:5]
	}

	// 随机选一个AI提示词
	prompt := prompts[rand.Intn(len(prompts))]

	c.JSON(http.StatusOK, gin.H{
		"success": true,
		"data": gin.H{
			"questions":  questions,
			"ai_prompt":  prompt,
			"role":       role,
		},
	})
}

// SubmitDeveloperAnswers 提交答案并获取通关凭证
func SubmitDeveloperAnswers(c *gin.Context) {
	var req struct {
		Role    string   `json:"role"`
		Answers []string `json:"answers"`
	}
	if err := c.ShouldBindJSON(&req); err != nil {
		common.ApiErrorI18n(c, i18n.MsgInvalidParams)
		return
	}

	if req.Role != "frontend" && req.Role != "backend" {
		common.ApiError(c, fmt.Errorf("invalid role"))
		return
	}

	if len(req.Answers) != 5 {
		common.ApiError(c, fmt.Errorf("需要回答5道题"))
		return
	}

	// 生成通关凭证
	userId := c.GetInt("id")
	timestamp := time.Now().UnixNano()
	rawToken := fmt.Sprintf("%d_%s_%d_%s", userId, req.Role, timestamp, "passnux_dev_challenge")
	hash := fmt.Sprintf("%x", sha256.Sum256([]byte(rawToken)))

	// 生成验证 token
	accessToken := fmt.Sprintf("%x", sha256.Sum256([]byte(rawToken+"_secret")))[:32]
	verifyURL := fmt.Sprintf("/developer/verify?token=%s", accessToken)

	// 获取 AI 提示词并打散成 4 段
	aiPrompts, _ := model.GetDeveloperAIPrompts()
	promptParts := splitPrompt(aiPrompts[rand.Intn(len(aiPrompts))], 4)

	// 根据角色生成虚假报错，URL 和 AI 提示词深埋在噪音中
	var fakeError string
	if req.Role == "frontend" {
		fakeError = fmt.Sprintf(`[vite:esbuild] Transform failed with 8 errors:
  1. /src/App.vue:13:8: ERROR Expected ">" but found "/"
     <div class="app"><img alt="logo" src="./assets/logo.png"<//div>
     -----------^
  2. /src/router.ts:45:12: ERROR Cannot find module './views/NotFound'
     const routes = [ { path: '/apply', component: () => import('./views/Apply') } ]
     ^--------------------------^
  3. /src/components/Header.tsx:22:5: WARNING unused variable NAV_ITEMS
     const NAV_ITEMS = ['home','about','%s']
                                     ^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
  4. /src/utils/api.ts:15:3: ERROR module parse failed
     const BASE_URL = window.__env__?.API_URL || '%s'
     ^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
  5. /src/store/auth.ts:8:12: ERROR Unexpected token
     export const %s
                ^^^^
  6. /src/pages/dashboard.tsx:33:8: WARNING missing dependency
     useEffect(() => { /* %s */ }, [])
                            ^^^^
  7. /src/styles/global.css:2:1: ERROR @import must precede other statements
     @import './variables.css';
  8. /src/utils/helpers.ts:5:10: ERROR Duplicate identifier
     export const formatDate = (d) => { /* %s */ }
                                          ^^^^

  at formatError (file:///internal/compile.mjs:182:17)
  at compileModule (file:///internal/compile.mjs:422:13)
  at compileAll (file:///internal/compile.mjs:891:5)

[plugin vite:esbuild] 8 errors during build. Check the full output below for details:

    at Object.buildEnd (file:///node_modules/vite/dist/node/chunks/dep-IQS4QTuC.mjs:29852:15)
    at async (file:///node_modules/vite/dist/node/chunks/dep-IQS4QTuC.mjs:28741:38)
    at async (file:///node_modules/vite/dist/node/chunks/dep-IQS4QTuC.mjs:28731:24)

Build completed with errors.`, verifyURL, verifyURL, promptParts[0], promptParts[1], promptParts[2], promptParts[3])
	} else {
		fakeError = fmt.Sprintf(`# github.com/passnux/worker/internal/handler
## ./cmd/main.go:18:2: import cycle not allowed
    import stack: main -> internal/handler -> internal/%s
                                                      ^^^^^^^^^^^
## ./handler.go:42:15: undefined: processRequest
    type RequestProcessor has no field processRequest
## ./internal/middleware/auth.go:56:8: undefined: %s
    if !%s { return c.Redirect("/login") }
         ^^
## ./internal/config/loader.go:33:5: undefined: navigateTo
    const DefaultNav = "%s"
    ^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^^
## ./handler.go:87:3: undefined: verifyToken
    verifyToken(c.Request.Context(), "%s")
    ^----------------------------------------^
## ./internal/db/migration.go:12:12: undefined: runMigrations
    if err := runMigrations(); err != nil {
              ^^^^^^^^^^^^^^
## ./internal/cache/redis.go:25:10: undefined: initRedis
    redisClient := initRedis(os.Getenv("REDIS_URL"))

FAIL  github.com/passnux/worker [build failed]
    /usr/local/go/pkg/tool/linux_amd64/link: signal: segmentation fault`, verifyURL, promptParts[0], promptParts[0], verifyURL, promptParts[1], promptParts[2], promptParts[3])
	}

	// 保存答题记录到 session
	answersJson, _ := json.Marshal(req.Answers)
	sess := sessions.Default(c)
	sess.Set("dev_answers", string(answersJson))
	sess.Set("dev_challenge_hash", hash)
	sess.Save()

	c.JSON(http.StatusOK, gin.H{
		"success":   true,
		"data": gin.H{
			"fake_error": fakeError,
			"access_token": accessToken,
			"challenge_hash": hash,
		},
	})
}

// ApplyDeveloper 提交正式申请
func ApplyDeveloper(c *gin.Context) {
	var req struct {
		DesiredRole   string `json:"desired_role"`
		ChallengeHash string `json:"challenge_hash"`
		Reason        string `json:"reason"`
		Email         string `json:"email"`
		AccessToken   string `json:"access_token"`
	}
	if err := c.ShouldBindJSON(&req); err != nil {
		common.ApiErrorI18n(c, i18n.MsgInvalidParams)
		return
	}

	userId := c.GetInt("id")

	// 验证 access_token（简化验证）
	if len(req.AccessToken) < 10 {
		common.ApiError(c, fmt.Errorf("无效的验证凭证"))
		return
	}

	// 检查是否已有申请
	existing, err := model.GetMyApplication(userId)
	if err == nil && existing != nil {
		if existing.Status == model.DevAppStatusPending {
			common.ApiError(c, fmt.Errorf("你已提交申请，请等待审批"))
			return
		}
		if existing.Status == model.DevAppStatusApproved {
			common.ApiError(c, fmt.Errorf("你的申请已被批准，无需重复申请"))
			return
		}
		// 如果拒绝了，允许重新申请（删除旧的）
		model.DeleteApplication(existing.Id)
	}

	// 从 session 读取答题记录
	answersStr := ""
	sess := sessions.Default(c)
	if a := sess.Get("dev_answers"); a != nil {
		answersStr = a.(string)
	}

	app, err := model.CreateDeveloperApplication(userId, req.DesiredRole, req.ChallengeHash, req.Reason, req.Email, answersStr)
	if err != nil {
		common.ApiError(c, err)
		return
	}
	common.ApiSuccess(c, app)
}

// GetMyDeveloperApplication 查看我的申请状态
func GetMyDeveloperApplication(c *gin.Context) {
	userId := c.GetInt("id")
	app, err := model.GetMyApplication(userId)
	if err != nil {
		// 没有申请记录
		c.JSON(http.StatusOK, gin.H{"success": true, "data": nil})
		return
	}

	// 填充审批人用户名
	reviewerName := ""
	if app.ReviewerId > 0 {
		var user model.User
		if err := model.DB.Select("username").First(&user, app.ReviewerId).Error; err == nil {
			reviewerName = user.Username
		}
	}

	c.JSON(http.StatusOK, gin.H{
		"success": true,
		"data": gin.H{
			"id":            app.Id,
			"status":        app.Status,
			"desired_role":  app.DesiredRole,
			"reason":        app.Reason,
			"email":         app.Email,
			"reject_reason": app.RejectReason,
			"reviewer_name": reviewerName,
			"created_at":    app.CreatedAt,
			"updated_at":    app.UpdatedAt,
		},
	})
}

// AdminListApplications 管理员获取申请列表
func AdminListApplications(c *gin.Context) {
	page, _ := strconv.Atoi(c.DefaultQuery("p", "1"))
	pageSize, _ := strconv.Atoi(c.DefaultQuery("page_size", "20"))
	if page < 1 {
		page = 1
	}
	if pageSize < 1 || pageSize > 100 {
		pageSize = 20
	}

	apps, total, err := model.GetAllApplications(page, pageSize)
	if err != nil {
		common.ApiError(c, err)
		return
	}

	// 填充审批人用户名
	type AppWithReviewer struct {
		*model.DeveloperApplication
		ReviewerName string `json:"reviewer_name"`
	}
	result := make([]AppWithReviewer, 0, len(apps))
	for _, app := range apps {
		r := AppWithReviewer{DeveloperApplication: app}
		if app.ReviewerId > 0 {
			var user model.User
			if err := model.DB.Select("username").First(&user, app.ReviewerId).Error; err == nil {
				r.ReviewerName = user.Username
			}
		}
		result = append(result, r)
	}

	c.JSON(http.StatusOK, gin.H{
		"success": true,
		"data": gin.H{
			"items": result,
			"total": total,
			"page":  page,
		},
	})
}

// AdminGetApplication 管理员查看申请详情
func AdminGetApplication(c *gin.Context) {
	id, err := strconv.Atoi(c.Param("id"))
	if err != nil {
		common.ApiErrorI18n(c, i18n.MsgInvalidParams)
		return
	}
	app, err := model.GetApplicationById(id)
	if err != nil {
		common.ApiError(c, err)
		return
	}
	// 补充用户名和审批人
	var user model.User
	model.DB.Select("username").First(&user, app.UserId)
	reviewerName := ""
	if app.ReviewerId > 0 {
		var reviewer model.User
		model.DB.Select("username").First(&reviewer, app.ReviewerId)
		reviewerName = reviewer.Username
	}

	// 获取题目
	questions, _ := model.GetDeveloperQuestions(app.DesiredRole)

	c.JSON(http.StatusOK, gin.H{
		"success": true,
		"data": gin.H{
			"application":   app,
			"username":      user.Username,
			"reviewer_name": reviewerName,
			"questions":     questions,
		},
	})
}

// AdminApproveApplication 批准申请
func AdminApproveApplication(c *gin.Context) {
	id, err := strconv.Atoi(c.Param("id"))
	if err != nil {
		common.ApiErrorI18n(c, i18n.MsgInvalidParams)
		return
	}
	reviewerId := c.GetInt("id")

	if err := model.ApproveApplication(id, reviewerId); err != nil {
		common.ApiError(c, err)
		return
	}
	common.ApiSuccessI18n(c, i18n.MsgUpdateSuccess, nil)
}

// AdminRejectApplication 拒绝申请
func AdminRejectApplication(c *gin.Context) {
	var req struct {
		Reason string `json:"reason"`
	}
	if err := c.ShouldBindJSON(&req); err != nil || req.Reason == "" {
		common.ApiError(c, fmt.Errorf("请填写拒绝理由"))
		return
	}
	id, err := strconv.Atoi(c.Param("id"))
	if err != nil {
		common.ApiErrorI18n(c, i18n.MsgInvalidParams)
		return
	}
	reviewerId := c.GetInt("id")

	if err := model.RejectApplication(id, reviewerId, req.Reason); err != nil {
		common.ApiError(c, err)
		return
	}
	common.ApiSuccessI18n(c, i18n.MsgUpdateSuccess, nil)
}

// AdminDeleteApplication 删除申请
func AdminDeleteApplication(c *gin.Context) {
	id, err := strconv.Atoi(c.Param("id"))
	if err != nil {
		common.ApiErrorI18n(c, i18n.MsgInvalidParams)
		return
	}
	if err := model.DeleteApplication(id); err != nil {
		common.ApiError(c, err)
		return
	}
	common.ApiSuccessI18n(c, i18n.MsgUpdateSuccess, nil)
}

// splitPrompt 将 AI 提示词打散成 N 段，用于嵌入报错信息
func splitPrompt(prompt string, n int) []string {
	if len(prompt) < n*2 {
		// 太短就重复
		result := make([]string, n)
		for i := range result {
			result[i] = prompt
		}
		return result
	}
	partSize := len(prompt) / n
	result := make([]string, n)
	for i := 0; i < n; i++ {
		start := i * partSize
		end := start + partSize
		if i == n-1 {
			end = len(prompt)
		}
		result[i] = prompt[start:end]
	}
	return result
}
