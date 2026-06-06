package controller

import (
	"fmt"
	"net/http"
	"os"
	"path/filepath"
	"strconv"
	"strings"

	"github.com/QuantumNous/new-api/common"
	"github.com/QuantumNous/new-api/i18n"
	"github.com/QuantumNous/new-api/model"

	"github.com/gin-gonic/gin"
)

// GetMyStaticServices 获取我的静态服务列表
func GetMyStaticServices(c *gin.Context) {
	userId := c.GetInt("id")
	services, err := model.GetUserStaticServices(userId)
	if err != nil {
		common.ApiError(c, err)
		return
	}
	common.ApiSuccess(c, services)
}

// CreateStaticService 购买静态服务
func CreateStaticService(c *gin.Context) {
	var req struct {
		Tier string `json:"tier"`
		Name string `json:"name"`
	}
	if err := c.ShouldBindJSON(&req); err != nil || req.Tier == "" {
		common.ApiErrorI18n(c, i18n.MsgInvalidParams)
		return
	}

	userId := c.GetInt("id")
	role := c.GetInt("role")

	// 查找套餐
	var dailyCost int64
	tierFound := false
	for _, t := range model.StaticTiers {
		if t.Name == req.Tier {
			dailyCost = t.DailyCost
			tierFound = true
			break
		}
	}
	if !tierFound {
		common.ApiError(c, fmt.Errorf("套餐不存在"))
		return
	}

	// 管理员和开发者免费用 Pro
	isFree := role >= 30
	if isFree && dailyCost > 0 {
		dailyCost = 0
	}

	if !isFree {
			// 扣费（第一个月）
			cost := dailyCost * 30
			if err := model.DecreaseUserQuota(userId, int(cost), false); err != nil {
				common.ApiError(c, fmt.Errorf("余额不足"))
				return
			}
		}

		svc, err := model.CreateStaticService(userId, req.Tier, req.Name)
	if err != nil {
		common.ApiError(c, err)
		return
	}
	common.ApiSuccess(c, svc)
}

// DeleteStaticService 删除静态服务
func DeleteStaticService(c *gin.Context) {
	id, err := strconv.Atoi(c.Param("id"))
	if err != nil {
		common.ApiErrorI18n(c, i18n.MsgInvalidParams)
		return
	}
	userId := c.GetInt("id")
	if err := model.DB.Where("id = ? AND user_id = ?", id, userId).Delete(&model.StaticService{}).Error; err != nil {
		common.ApiError(c, err)
		return
	}
	common.ApiSuccessI18n(c, i18n.MsgUpdateSuccess, nil)
}

// GetConsoleDashboard 获取控制台仪表盘数据
func GetConsoleDashboard(c *gin.Context) {
	userId := c.GetInt("id")
	isAdmin := c.GetInt("role") >= 30

	var servicesCount int64
	var totalStorage int64
	var services []model.StaticService

	if isAdmin {
		model.DB.Model(&model.StaticService{}).Count(&servicesCount)
		model.DB.Find(&services)
	} else {
		model.DB.Model(&model.StaticService{}).Where("user_id = ?", userId).Count(&servicesCount)
		model.DB.Where("user_id = ?", userId).Find(&services)
	}

	for _, svc := range services {
		totalStorage += svc.StorageUsed
	}

	// 统计文件类型分布（从实际文件系统扫描）
	htmlCSS, images, scripts, others := int64(0), int64(0), int64(0), int64(0)
	extMap := map[string]string{
		".html": "html", ".htm": "html", ".css": "html",
		".js": "script",
		".png": "image", ".jpg": "image", ".jpeg": "image", ".gif": "image",
		".svg": "image", ".webp": "image", ".ico": "image",
	}
	for _, svc := range services {
		dir := fmt.Sprintf("/data/static/%s", svc.ShortCode)
		filepath.Walk(dir, func(path string, info os.FileInfo, err error) error {
			if err != nil || info.IsDir() {
				return nil
			}
			ext := strings.ToLower(filepath.Ext(path))
			switch extMap[ext] {
			case "html":
				htmlCSS += info.Size()
			case "script":
				scripts += info.Size()
			case "image":
				images += info.Size()
			default:
				others += info.Size()
			}
			return nil
		})
	}

	common.ApiSuccess(c, gin.H{
		"services_count": servicesCount,
		"storage": gin.H{
			"total":    totalStorage,
			"html_css": htmlCSS / 1024 / 1024,
			"images":   images / 1024 / 1024,
			"scripts":  scripts / 1024 / 1024,
			"others":   others / 1024 / 1024,
		},
		"traffic": []map[string]interface{}{
			{"date": "06-01", "inbound": 0, "outbound": 0},
		},
	})
}

// StaticFileServe 提供静态文件访问
func StaticFileServe(c *gin.Context) {
	shortCode := c.Param("short_code")
	if shortCode == "" {
		shortCode = c.Query("code")
	}
	if shortCode == "" {
		shortCode = c.Query("=")
	}
	filepath := c.Param("filepath")
	if filepath == "" || filepath == "/" {
		filepath = "/index.html"
	}

	svc, err := model.GetStaticServiceByShortCode(shortCode)
	if err != nil {
		c.String(http.StatusNotFound, "Service not found")
		return
	}
	if svc.Status != model.StaticStatusActive {
		c.String(http.StatusForbidden, "Service suspended")
		return
	}

	fullPath := fmt.Sprintf("/data/static/%s%s", shortCode, filepath)
	if _, err := os.Stat(fullPath); os.IsNotExist(err) {
		for _, dir := range []string{"dist", "build", "public", "www", "output"} {
			candidate := "/data/static/" + shortCode + "/" + dir + filepath
			if filepath == "/index.html" || filepath == "/" {
				candidate = "/data/static/" + shortCode + "/" + dir + "/index.html"
			}
			if _, e := os.Stat(candidate); e == nil { fullPath = candidate; break }
		}
		if _, e := os.Stat(fullPath); os.IsNotExist(e) {
			entries, _ := os.ReadDir("/data/static/" + shortCode)
			for _, entry := range entries {
				if entry.IsDir() {
					inner := "/data/static/" + shortCode + "/" + entry.Name() + "/index.html"
					if _, e2 := os.Stat(inner); e2 == nil { fullPath = inner; break }
				}
			}
		}
	}
	if _, err := os.Stat(fullPath); os.IsNotExist(err) {
		c.String(http.StatusNotFound, "File not found")
		return
	}
	contentType := detectContentType(fullPath)
	data, _ := os.ReadFile(fullPath)
	c.Data(http.StatusOK, contentType, data)
}

func detectContentType(path string) string {
	switch {
	case strings.HasSuffix(path, ".html"): return "text/html; charset=utf-8"
	case strings.HasSuffix(path, ".css"): return "text/css; charset=utf-8"
	case strings.HasSuffix(path, ".js"): return "application/javascript; charset=utf-8"
	case strings.HasSuffix(path, ".png"): return "image/png"
	case strings.HasSuffix(path, ".jpg"), strings.HasSuffix(path, ".jpeg"): return "image/jpeg"
	case strings.HasSuffix(path, ".svg"): return "image/svg+xml"
	case strings.HasSuffix(path, ".webp"): return "image/webp"
	case strings.HasSuffix(path, ".ico"): return "image/x-icon"
	default: return "application/octet-stream"
	}
}
