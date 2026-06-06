package controller

import (
	"archive/zip"
	"bytes"
	"fmt"
	"io"
	"os"
	"path/filepath"
	"strconv"
	"strings"
	"time"

	"github.com/QuantumNous/new-api/common"
	"github.com/QuantumNous/new-api/model"

	"github.com/gin-gonic/gin"
)

// 允许的文件扩展名
var allowedExts = map[string]bool{
	".html": true, ".htm": true, ".css": true, ".js": true,
	".png": true, ".jpg": true, ".jpeg": true, ".gif": true,
	".svg": true, ".webp": true, ".ico": true, ".bmp": true,
	".json": true, ".xml": true, ".txt": true, ".md": true,
	".woff": true, ".woff2": true, ".ttf": true, ".eot": true,
	".map": true,
}

func getServiceDir(shortCode string) string {
	return fmt.Sprintf("/data/static/%s", shortCode)
}

// UploadStaticZip 上传并解压 ZIP
func UploadStaticZip(c *gin.Context) {
	serviceIdStr := c.Param("id")
	serviceId, err := strconv.Atoi(serviceIdStr)
	if err != nil {
		common.ApiError(c, fmt.Errorf("invalid service id"))
		return
	}

	userId := c.GetInt("id")
	var svc model.StaticService
	if err := model.DB.Where("id = ? AND user_id = ?", serviceId, userId).First(&svc).Error; err != nil {
		common.ApiError(c, fmt.Errorf("服务不存在"))
		return
	}

	file, header, err := c.Request.FormFile("file")
	if err != nil {
		common.ApiError(c, fmt.Errorf("请上传 ZIP 文件"))
		return
	}
	defer file.Close()

	// 检查文件后缀
	if !strings.HasSuffix(header.Filename, ".zip") {
		common.ApiError(c, fmt.Errorf("仅支持 ZIP 格式"))
		return
	}

	// 读取 ZIP
	data, err := io.ReadAll(file)
	if err != nil {
		common.ApiError(c, fmt.Errorf("读取文件失败"))
		return
	}

	zipReader, err := zip.NewReader(bytes.NewReader(data), int64(len(data)))
	if err != nil {
		common.ApiError(c, fmt.Errorf("ZIP 文件损坏"))
		return
	}

	// 检查文件大小（限制 50MB）
	var totalSize int64
	for _, f := range zipReader.File {
		totalSize += int64(f.UncompressedSize64)
	}
	if totalSize > 200*1024*1024 {
		common.ApiError(c, fmt.Errorf("ZIP 文件超过 50MB 限制"))
		return
	}

	serviceDir := getServiceDir(svc.ShortCode)

	// 清空旧文件
	os.RemoveAll(serviceDir)
	os.MkdirAll(serviceDir, 0755)

	// 验证并解压
	var rejectedFiles []string
	var extractedCount int
	for _, f := range zipReader.File {
		// 跳过目录
		if f.FileInfo().IsDir() {
			continue
		}

		// 安全路径检查
		targetPath := filepath.Join(serviceDir, f.Name)
		if !strings.HasPrefix(targetPath, filepath.Clean(serviceDir)+string(os.PathSeparator)) {
			rejectedFiles = append(rejectedFiles, f.Name+" (path traversal)")
			continue
		}

		// 创建目录
		if err := os.MkdirAll(filepath.Dir(targetPath), 0755); err != nil {
			continue
		}

		// 写入文件
		rc, err := f.Open()
		if err != nil {
			continue
		}

		outFile, err := os.Create(targetPath)
		if err != nil {
			rc.Close()
			continue
		}

		_, err = io.Copy(outFile, rc)
		rc.Close()
		outFile.Close()
		if err != nil {
			continue
		}
		extractedCount++
	}

	// 记录部署时间
	now := time.Now().Unix()
	model.DB.Model(&svc).Update("last_deploy", now)

	// 统计文件总大小
	var totalUsed int64
	filepath.Walk(serviceDir, func(path string, info os.FileInfo, err error) error {
		if err == nil && !info.IsDir() {
			totalUsed += info.Size()
		}
		return nil
	})
	model.DB.Model(&svc).Update("storage_used", totalUsed/1024/1024)

	common.ApiSuccess(c, gin.H{
		"extracted": extractedCount,
		"rejected":  rejectedFiles,
	})
}

// ListStaticFiles 列出服务文件
func ListStaticFiles(c *gin.Context) {
	serviceIdStr := c.Param("id")
	serviceId, err := strconv.Atoi(serviceIdStr)
	if err != nil {
		common.ApiError(c, fmt.Errorf("invalid service id"))
		return
	}

	userId := c.GetInt("id")
	var svc model.StaticService
	if err := model.DB.Where("id = ? AND user_id = ?", serviceId, userId).First(&svc).Error; err != nil {
		common.ApiError(c, fmt.Errorf("服务不存在"))
		return
	}

	serviceDir := getServiceDir(svc.ShortCode)
	var files []map[string]interface{}

	filepath.Walk(serviceDir, func(path string, info os.FileInfo, err error) error {
		if err != nil || info.IsDir() {
			return nil
		}
		relPath, _ := filepath.Rel(serviceDir, path)
		files = append(files, map[string]interface{}{
			"path": relPath,
			"size": info.Size(),
		})
		return nil
	})

	common.ApiSuccess(c, files)
}

// DeleteStaticFile 删除文件
func DeleteStaticFile(c *gin.Context) {
	serviceIdStr := c.Param("id")
	serviceId, err := strconv.Atoi(serviceIdStr)
	if err != nil {
		common.ApiError(c, fmt.Errorf("invalid service id"))
		return
	}

	userId := c.GetInt("id")
	var svc model.StaticService
	if err := model.DB.Where("id = ? AND user_id = ?", serviceId, userId).First(&svc).Error; err != nil {
		common.ApiError(c, fmt.Errorf("服务不存在"))
		return
	}

	filePath := c.Query("path")
	if filePath == "" {
		common.ApiError(c, fmt.Errorf("path required"))
		return
	}

	fullPath := filepath.Join(getServiceDir(svc.ShortCode), filePath)
	if !strings.HasPrefix(fullPath, filepath.Clean(getServiceDir(svc.ShortCode))+string(os.PathSeparator)) {
		common.ApiError(c, fmt.Errorf("invalid path"))
		return
	}

	if err := os.Remove(fullPath); err != nil {
		common.ApiError(c, err)
		return
	}
	common.ApiSuccess(c, nil)
}
