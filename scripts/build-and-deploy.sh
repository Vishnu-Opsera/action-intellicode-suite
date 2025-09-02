#!/bin/bash

# LLM-Powered CI/CD Service - Build and Deploy Script
# This script helps build, test, and deploy the containerized LLM service

set -e

# Configuration
IMAGE_NAME="llm-cicd-service"
REGISTRY="ghcr.io"
ORGANIZATION="your-org"
VERSION=${1:-"latest"}
FULL_IMAGE_NAME="${REGISTRY}/${ORGANIZATION}/${IMAGE_NAME}:${VERSION}"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Helper functions
log_info() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

log_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

log_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

log_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Check prerequisites
check_prerequisites() {
    log_info "Checking prerequisites..."
    
    if ! command -v docker &> /dev/null; then
        log_error "Docker is not installed. Please install Docker first."
        exit 1
    fi
    
    if ! command -v jq &> /dev/null; then
        log_warning "jq is not installed. Some features may not work properly."
    fi
    
    log_success "Prerequisites check completed"
}

# Build the Docker image
build_image() {
    log_info "Building Docker image: ${FULL_IMAGE_NAME}"
    
    # Build the image
    docker build -t "${FULL_IMAGE_NAME}" .
    
    if [ $? -eq 0 ]; then
        log_success "Docker image built successfully"
    else
        log_error "Failed to build Docker image"
        exit 1
    fi
}

# Test the Docker image
test_image() {
    log_info "Testing Docker image..."
    
    # Start the container
    CONTAINER_ID=$(docker run -d \
        -p 3000:3000 \
        -e CLAUDE_API_KEY="test-key" \
        -e NODE_ENV=production \
        "${FULL_IMAGE_NAME}")
    
    if [ $? -ne 0 ]; then
        log_error "Failed to start container for testing"
        exit 1
    fi
    
    # Wait for service to be ready
    log_info "Waiting for service to be ready..."
    for i in {1..30}; do
        if curl -f -s http://localhost:3000/health > /dev/null 2>&1; then
            log_success "Service is ready!"
            break
        fi
        if [ $i -eq 30 ]; then
            log_error "Service failed to start within 60 seconds"
            docker logs "${CONTAINER_ID}"
            docker stop "${CONTAINER_ID}" > /dev/null 2>&1
            docker rm "${CONTAINER_ID}" > /dev/null 2>&1
            exit 1
        fi
        sleep 2
    done
    
    # Test health endpoint
    log_info "Testing health endpoint..."
    HEALTH_RESPONSE=$(curl -s http://localhost:3000/health)
    if echo "${HEALTH_RESPONSE}" | jq -e '.status == "healthy"' > /dev/null 2>&1; then
        log_success "Health check passed"
    else
        log_warning "Health check response: ${HEALTH_RESPONSE}"
    fi
    
    # Test API status endpoint
    log_info "Testing API status endpoint..."
    STATUS_RESPONSE=$(curl -s http://localhost:3000/api/status)
    if echo "${STATUS_RESPONSE}" | jq -e '.service' > /dev/null 2>&1; then
        log_success "API status check passed"
    else
        log_warning "API status response: ${STATUS_RESPONSE}"
    fi
    
    # Cleanup
    log_info "Cleaning up test container..."
    docker stop "${CONTAINER_ID}" > /dev/null 2>&1
    docker rm "${CONTAINER_ID}" > /dev/null 2>&1
    
    log_success "Image testing completed successfully"
}

# Push the image to registry
push_image() {
    log_info "Pushing image to registry: ${FULL_IMAGE_NAME}"
    
    # Check if user is logged in to the registry
    if ! docker info | grep -q "Username"; then
        log_warning "You may need to login to the registry first:"
        log_warning "docker login ${REGISTRY}"
    fi
    
    # Push the image
    docker push "${FULL_IMAGE_NAME}"
    
    if [ $? -eq 0 ]; then
        log_success "Image pushed successfully to ${FULL_IMAGE_NAME}"
    else
        log_error "Failed to push image to registry"
        exit 1
    fi
}

# Run the container locally
run_local() {
    log_info "Running container locally..."
    
    # Check if container is already running
    if docker ps | grep -q "${IMAGE_NAME}"; then
        log_warning "Container is already running. Stopping it first..."
        docker stop "${IMAGE_NAME}" > /dev/null 2>&1
        docker rm "${IMAGE_NAME}" > /dev/null 2>&1
    fi
    
    # Run the container
    docker run -d \
        --name "${IMAGE_NAME}" \
        -p 3000:3000 \
        -e CLAUDE_API_KEY="${CLAUDE_API_KEY:-test-key}" \
        -e GITHUB_TOKEN="${GITHUB_TOKEN:-test-token}" \
        -e NODE_ENV=production \
        "${FULL_IMAGE_NAME}"
    
    if [ $? -eq 0 ]; then
        log_success "Container started successfully"
        log_info "Service is available at: http://localhost:3000"
        log_info "Health check: http://localhost:3000/health"
        log_info "API status: http://localhost:3000/api/status"
        log_info "To view logs: docker logs -f ${IMAGE_NAME}"
        log_info "To stop: docker stop ${IMAGE_NAME}"
    else
        log_error "Failed to start container"
        exit 1
    fi
}

# Show usage information
show_usage() {
    echo "Usage: $0 [COMMAND] [VERSION]"
    echo ""
    echo "Commands:"
    echo "  build     Build the Docker image"
    echo "  test      Test the Docker image"
    echo "  push      Push the image to registry"
    echo "  run       Run the container locally"
    echo "  all       Build, test, and push the image"
    echo "  help      Show this help message"
    echo ""
    echo "Examples:"
    echo "  $0 build v1.0.0"
    echo "  $0 test"
    echo "  $0 push latest"
    echo "  $0 run"
    echo "  $0 all v1.0.0"
    echo ""
    echo "Environment Variables:"
    echo "  CLAUDE_API_KEY    Claude API key for testing"
    echo "  GITHUB_TOKEN      GitHub token for testing"
    echo "  REGISTRY          Docker registry (default: ghcr.io)"
    echo "  ORGANIZATION      Organization name (default: your-org)"
}

# Main script logic
main() {
    local command=${1:-"help"}
    local version=${2:-"latest"}
    
    # Update version if provided
    if [ "$2" != "" ]; then
        VERSION="$2"
        FULL_IMAGE_NAME="${REGISTRY}/${ORGANIZATION}/${IMAGE_NAME}:${VERSION}"
    fi
    
    case $command in
        "build")
            check_prerequisites
            build_image
            ;;
        "test")
            check_prerequisites
            test_image
            ;;
        "push")
            check_prerequisites
            push_image
            ;;
        "run")
            check_prerequisites
            run_local
            ;;
        "all")
            check_prerequisites
            build_image
            test_image
            push_image
            log_success "All operations completed successfully!"
            ;;
        "help"|*)
            show_usage
            ;;
    esac
}

# Run main function with all arguments
main "$@"
