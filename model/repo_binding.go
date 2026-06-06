package model

import (
	"time"
)

type RepoBinding struct {
	Id            int    `json:"id"`
	UserId        int    `json:"user_id" gorm:"index"`
	ServiceId     int    `json:"service_id" gorm:"uniqueIndex"`
	RepoFullName  string `json:"repo_full_name" gorm:"type:varchar(256)"`
	Branch        string `json:"branch" gorm:"type:varchar(64);default:main"`
	WorkflowName  string `json:"workflow_name" gorm:"type:varchar(128)"`
	ArtifactName  string `json:"artifact_name" gorm:"type:varchar(128)"`
	WebhookSecret string `json:"webhook_secret" gorm:"type:varchar(64)"`
	LastDeploy    int64  `json:"last_deploy"`
	LastStatus    string `json:"last_status" gorm:"type:varchar(32);default:pending"`
	CreatedAt     int64  `json:"created_at"`
	UpdatedAt     int64  `json:"updated_at"`
}

func (RepoBinding) TableName() string {
	return "repo_bindings"
}

func CreateRepoBinding(userId, serviceId int, repo, branch, workflow, artifact string) (*RepoBinding, error) {
	now := time.Now().Unix()
	b := &RepoBinding{
		UserId:       userId,
		ServiceId:    serviceId,
		RepoFullName: repo,
		Branch:       branch,
		WorkflowName: workflow,
		ArtifactName: artifact,
		LastDeploy:   now,
		LastStatus:   "pending",
		CreatedAt:    now,
		UpdatedAt:    now,
	}
	err := DB.Create(b).Error
	return b, err
}

func GetRepoBindingByServiceId(serviceId int) (*RepoBinding, error) {
	var b RepoBinding
	err := DB.Where("service_id = ?", serviceId).First(&b).Error
	return &b, err
}

func DeleteRepoBinding(serviceId int) error {
	return DB.Where("service_id = ?", serviceId).Delete(&RepoBinding{}).Error
}
