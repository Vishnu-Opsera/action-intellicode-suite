package main

import (
	"github.com/api-documentation/mcp-server/config"
	"github.com/api-documentation/mcp-server/models"
	tools_status "github.com/api-documentation/mcp-server/tools/status"
	tools_health "github.com/api-documentation/mcp-server/tools/health"
	tools_analysis "github.com/api-documentation/mcp-server/tools/analysis"
	tools_batch "github.com/api-documentation/mcp-server/tools/batch"
	tools_deployment "github.com/api-documentation/mcp-server/tools/deployment"
	tools_reports "github.com/api-documentation/mcp-server/tools/reports"
	tools_tests "github.com/api-documentation/mcp-server/tools/tests"
)

func GetAll(cfg *config.APIConfig) []models.Tool {
	return []models.Tool{
		tools_status.CreateGet_api_statusTool(cfg),
		tools_health.CreateGet_healthTool(cfg),
		tools_analysis.CreatePost_api_analyzeTool(cfg),
		tools_batch.CreatePost_api_batchTool(cfg),
		tools_deployment.CreatePost_api_deployTool(cfg),
		tools_reports.CreatePost_api_generate_reportTool(cfg),
		tools_tests.CreatePost_api_generate_testsTool(cfg),
	}
}
