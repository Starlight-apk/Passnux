package controller

import (
	"strconv"

	"github.com/QuantumNous/new-api/common"
	"github.com/QuantumNous/new-api/i18n"
	"github.com/QuantumNous/new-api/model"

	"github.com/gin-gonic/gin"
)

// AdminListAllServices 管理员获取所有静态服务
func AdminListAllServices(c *gin.Context) {
	var services []model.StaticService
	model.DB.Order("id desc").Find(&services)

	type ServiceWithUser struct {
		model.StaticService
		Username string `json:"username"`
	}
	result := make([]ServiceWithUser, 0, len(services))
	for _, svc := range services {
		username := ""
		var user model.User
		if err := model.DB.Select("username").First(&user, svc.UserId).Error; err == nil {
			username = user.Username
		}
		result = append(result, ServiceWithUser{StaticService: svc, Username: username})
	}
	common.ApiSuccess(c, result)
}

// AdminUpdateStaticService 管理员修改静态服务
func AdminUpdateStaticService(c *gin.Context) {
	id, _ := strconv.Atoi(c.Param("id"))
	var req struct {
		Name        string `json:"name"`
		StorageMax  int64  `json:"storage_max"`
		TrafficMax  int64  `json:"traffic_max"`
		DailyCost   int64  `json:"daily_cost"`
	}
	if err := c.ShouldBindJSON(&req); err != nil {
		common.ApiErrorI18n(c, i18n.MsgInvalidParams)
		return
	}
	updates := map[string]interface{}{}
	if req.Name != "" { updates["name"] = req.Name }
	if req.StorageMax > 0 { updates["storage_max"] = req.StorageMax }
	if req.TrafficMax > 0 { updates["traffic_max"] = req.TrafficMax }
	if req.DailyCost > 0 { updates["daily_cost"] = req.DailyCost }
	if err := model.DB.Model(&model.StaticService{}).Where("id = ?", id).Updates(updates).Error; err != nil {
		common.ApiError(c, err)
		return
	}
	common.ApiSuccessI18n(c, i18n.MsgUpdateSuccess, nil)
}

// AdminDeleteStaticService 管理员删除静态服务
func AdminDeleteStaticService(c *gin.Context) {
	id, _ := strconv.Atoi(c.Param("id"))
	model.DB.Delete(&model.StaticService{}, id)
	common.ApiSuccessI18n(c, i18n.MsgUpdateSuccess, nil)
}
