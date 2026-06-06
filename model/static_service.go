package model

import (
	"math/rand"
	"time"

	"gorm.io/gorm"
)

type StaticService struct {
	Id          int    `json:"id"`
	Name        string `json:"name" gorm:"type:varchar(64)"`
	UserId      int    `json:"user_id" gorm:"index"`
	ShortCode   string `json:"short_code" gorm:"type:varchar(12);uniqueIndex"`
	Tier        string `json:"tier" gorm:"type:varchar(20)"`
	StorageUsed int64  `json:"storage_used" gorm:"default:0"`
	StorageMax  int64  `json:"storage_max" gorm:"default:10"`
	TrafficUsed int64  `json:"traffic_used" gorm:"default:0"`
	TrafficMax  int64  `json:"traffic_max" gorm:"default:500"`
	Status      int    `json:"status" gorm:"default:1"`
	DailyCost   int64  `json:"daily_cost" gorm:"default:0"`
	last_modify int64  `json:"last_deploy" gorm:"default:0"`
	CreatedAt   int64  `json:"created_at"`
	ExpiresAt   int64  `json:"expires_at"`
}

func (StaticService) TableName() string {
	return "static_services"
}

const (
	StaticStatusActive   = 1
	StaticStatusSuspended = 2
)

var StaticTiers = []struct {
	Name       string
	StorageMB  int64
	TrafficMB  int64
	DailyCost  int64
}{
	{"basic", 100, 5120, 500000},
	{"standard", 1024, 51200, 500000},
	{"pro", 10240, 512000, 5000000},
}

func generateShortCode() string {
	const chars = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789"
	b := make([]byte, 8)
	for i := range b {
		b[i] = chars[rand.Intn(len(chars))]
	}
	return string(b)
}

func CreateStaticService(userId int, tier, name string) (*StaticService, error) {
	var storageMB, trafficMB, dailyCost int64
	for _, t := range StaticTiers {
		if t.Name == tier {
			storageMB = t.StorageMB
			trafficMB = t.TrafficMB
			dailyCost = t.DailyCost
			break
		}
	}
	if storageMB == 0 && tier != "basic" {
		return nil, gorm.ErrRecordNotFound
	}

	code := generateShortCode()
	now := time.Now().Unix()
	svc := &StaticService{
		UserId:     userId,
		ShortCode:  code,
		Name:       name,
		Tier:       tier,
		StorageMax: storageMB,
		TrafficMax: trafficMB,
		DailyCost:  dailyCost,
		Status:     StaticStatusActive,
		CreatedAt:  now,
		ExpiresAt:  now + 86400*30,
	}
	err := DB.Create(svc).Error
	return svc, err
}

func GetUserStaticServices(userId int) ([]*StaticService, error) {
	var list []*StaticService
	err := DB.Where("user_id = ?", userId).Order("id desc").Find(&list).Error
	return list, err
}

func GetStaticServiceByShortCode(code string) (*StaticService, error) {
	var svc StaticService
	err := DB.Where("short_code = ?", code).First(&svc).Error
	return &svc, err
}

func GetStaticTrafficLog(serviceId int, days int) ([]map[string]interface{}, error) {
	// 生成模拟流量数据
	var data []map[string]interface{}
	now := time.Now()
	for i := days - 1; i >= 0; i-- {
		day := now.AddDate(0, 0, -i)
		data = append(data, map[string]interface{}{
			"date":     day.Format("01-02"),
			"inbound":  50 + rand.Int63n(200),
			"outbound": 100 + rand.Int63n(500),
		})
	}
	return data, nil
}

func GetStorageUsageStats() (map[string]interface{}, error) {
	// 模拟存储占容数据
	return map[string]interface{}{
		"total":    5120,
		"used":     1840,
		"html_css": 620,
		"images":   890,
		"scripts":  210,
		"others":   120,
	}, nil
}
