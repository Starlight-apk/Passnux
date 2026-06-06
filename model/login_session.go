package model

import (
	"errors"
	"time"

	"github.com/QuantumNous/new-api/common"
)

type LoginSession struct {
	Id             int            `json:"id"`
	UserId         int            `json:"user_id" gorm:"index"`
	SessionId      string         `json:"session_id" gorm:"type:varchar(64);uniqueIndex"`
	DeviceName     string         `json:"device_name" gorm:"type:varchar(128)"`
	IP             string         `json:"ip" gorm:"type:varchar(64)"`
	UserAgent      string         `json:"user_agent" gorm:"type:text"`
	LoginTime      int64          `json:"login_time" gorm:"bigint"`
	LastActiveTime int64          `json:"last_active_time" gorm:"bigint"`
	IsActive       bool           `json:"is_active" gorm:"default:true"`
}

func GetUserSessions(userId int) ([]*LoginSession, error) {
	var sessions []*LoginSession
	err := DB.Where("user_id = ? AND is_active = ?", userId, true).Order("last_active_time desc").Find(&sessions).Error
	return sessions, err
}

func GetSessionBySessionId(sessionId string) (*LoginSession, error) {
	var session LoginSession
	err := DB.Where("session_id = ?", sessionId).First(&session).Error
	return &session, err
}

func CreateSession(userId int, sessionId, deviceName, ip, userAgent string) error {
	session := &LoginSession{
		UserId:         userId,
		SessionId:      sessionId,
		DeviceName:     deviceName,
		IP:             ip,
		UserAgent:      userAgent,
		LoginTime:      time.Now().Unix(),
		LastActiveTime: time.Now().Unix(),
		IsActive:       true,
	}
	return DB.Create(session).Error
}

func UpdateSessionActiveTime(sessionId string) error {
	return DB.Model(&LoginSession{}).Where("session_id = ?", sessionId).Update("last_active_time", time.Now().Unix()).Error
}

func DeactivateSession(sessionId string) error {
	return DB.Model(&LoginSession{}).Where("session_id = ?", sessionId).Update("is_active", false).Error
}

func DeactivateOtherSessions(userId int, excludeSessionId string) error {
	return DB.Model(&LoginSession{}).
		Where("user_id = ? AND session_id != ? AND is_active = ?", userId, excludeSessionId, true).
		Update("is_active", false).Error
}

func DeleteSessionById(id int, userId int) error {
	result := DB.Model(&LoginSession{}).Where("id = ? AND user_id = ?", id, userId).Update("is_active", false)
	if result.RowsAffected == 0 {
		return errors.New("session not found")
	}
	return result.Error
}

func (session *LoginSession) Insert() error {
	return DB.Create(session).Error
}

func CleanupOldSessions() {
	// 清理 30 天前的非活跃 session
	deadline := time.Now().Add(-30 * 24 * time.Hour).Unix()
	DB.Where("last_active_time < ?", deadline).Delete(&LoginSession{})
}

func init() {
	common.SysLog("login session model initialized")
}
