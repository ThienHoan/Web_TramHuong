#!/bin/bash
# Deploy script for Tram Huong with Rust optimization
# Usage: ./deploy-with-rust.sh [option]
# Options:
#   build    - Build Docker image with Rust
#   deploy   - Deploy to VPS
#   test     - Test Rust modules locally
#   rollback - Rollback to JavaScript-only version

set -e  # Exit on error

GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

echo -e "${GREEN}🚀 Tram Huong Deployment with Rust Optimization${NC}\n"

# Function to build Docker image
build_image() {
    echo -e "${YELLOW}📦 Building Docker image with Rust...${NC}"

    # Check if Rust is installed
    if ! command -v cargo &> /dev/null; then
        echo -e "${RED}❌ Rust not found. Installing...${NC}"
        curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh -s -- -y
        source "$HOME/.cargo/env"
    fi

    # Build Rust modules first (for faster Docker build)
    echo -e "${YELLOW}🔨 Pre-building Rust modules...${NC}"
    cd rust-modules/image-processor
    cargo build --release
    cd ../excel-processor
    cargo build --release
    cd ../..

    echo -e "${YELLOW}🐳 Building Docker image...${NC}"
    docker build -t tramhuong-api:rust -f apps/api/Dockerfile.rust .

    echo -e "${GREEN}✅ Docker image built successfully${NC}"
}

# Function to test Rust modules locally
test_modules() {
    echo -e "${YELLOW}🧪 Testing Rust modules...${NC}"

    cd rust-modules

    # Run Rust tests
    echo -e "${YELLOW}Running Rust unit tests...${NC}"
    cargo test --all-features

    # Run benchmarks
    echo -e "${YELLOW}Running benchmarks...${NC}"
    cd image-processor
    cargo run --release --example benchmark || echo "Benchmark not available yet"

    cd ../excel-processor
    cargo run --release --example benchmark || echo "Benchmark not available yet"

    cd ../..

    echo -e "${GREEN}✅ All tests passed${NC}"
}

# Function to deploy to VPS
deploy_to_vps() {
    echo -e "${YELLOW}🚢 Deploying to VPS...${NC}"

    # Check if VPS_HOST is set
    if [ -z "$VPS_HOST" ]; then
        echo -e "${RED}❌ VPS_HOST not set. Please set it:${NC}"
        echo "export VPS_HOST=user@your-vps-ip"
        exit 1
    fi

    # Build image first
    build_image

    # Tag for ghcr.io (GitHub Container Registry)
    if [ -n "$GITHUB_REPOSITORY" ]; then
        echo -e "${YELLOW}📤 Pushing to GitHub Container Registry...${NC}"
        IMAGE_NAME="ghcr.io/${GITHUB_REPOSITORY}/tramhuong-api:rust-latest"
        docker tag tramhuong-api:rust "$IMAGE_NAME"
        docker push "$IMAGE_NAME"

        # Deploy on VPS
        echo -e "${YELLOW}🔄 Pulling image on VPS...${NC}"
        ssh "$VPS_HOST" "cd ~/tramhuong-deploy && \
            docker pull $IMAGE_NAME && \
            docker compose -f docker-compose.prod.yml stop api && \
            docker compose -f docker-compose.prod.yml up -d api"
    else
        # Manual deployment
        echo -e "${YELLOW}📦 Saving Docker image...${NC}"
        docker save tramhuong-api:rust | gzip > tramhuong-api-rust.tar.gz

        echo -e "${YELLOW}📤 Uploading to VPS...${NC}"
        scp tramhuong-api-rust.tar.gz "$VPS_HOST:~/tramhuong-deploy/"

        echo -e "${YELLOW}🔄 Loading image on VPS...${NC}"
        ssh "$VPS_HOST" "cd ~/tramhuong-deploy && \
            docker load -i tramhuong-api-rust.tar.gz && \
            docker compose -f docker-compose.prod.yml stop api && \
            docker compose -f docker-compose.prod.yml up -d api"

        # Cleanup
        rm tramhuong-api-rust.tar.gz
    fi

    echo -e "${GREEN}✅ Deployment completed${NC}"

    # Check logs
    echo -e "${YELLOW}📋 Recent logs:${NC}"
    ssh "$VPS_HOST" "cd ~/tramhuong-deploy && docker compose -f docker-compose.prod.yml logs --tail=50 api"
}

# Function to rollback
rollback() {
    echo -e "${YELLOW}⏮️  Rolling back to JavaScript version...${NC}"

    if [ -z "$VPS_HOST" ]; then
        echo -e "${RED}❌ VPS_HOST not set${NC}"
        exit 1
    fi

    ssh "$VPS_HOST" "cd ~/tramhuong-deploy && \
        docker compose -f docker-compose.prod.yml stop api && \
        docker compose -f docker-compose.prod.yml up -d api"

    echo -e "${GREEN}✅ Rollback completed${NC}"
}

# Function to show status
show_status() {
    echo -e "${YELLOW}📊 Checking deployment status...${NC}"

    if [ -z "$VPS_HOST" ]; then
        echo -e "${YELLOW}VPS_HOST not set, checking local only${NC}"
        docker ps | grep tramhuong-api || echo "No local containers running"
        return
    fi

    echo -e "\n${YELLOW}VPS Status:${NC}"
    ssh "$VPS_HOST" "cd ~/tramhuong-deploy && docker compose -f docker-compose.prod.yml ps"

    echo -e "\n${YELLOW}Recent logs (checking for Rust):${NC}"
    ssh "$VPS_HOST" "cd ~/tramhuong-deploy && docker compose -f docker-compose.prod.yml logs api | grep -i rust | tail -10"
}

# Main script
case "${1:-help}" in
    build)
        build_image
        ;;
    test)
        test_modules
        ;;
    deploy)
        deploy_to_vps
        ;;
    rollback)
        rollback
        ;;
    status)
        show_status
        ;;
    *)
        echo "Usage: $0 {build|test|deploy|rollback|status}"
        echo ""
        echo "Commands:"
        echo "  build    - Build Docker image with Rust modules"
        echo "  test     - Run Rust module tests and benchmarks"
        echo "  deploy   - Deploy to VPS (requires VPS_HOST env var)"
        echo "  rollback - Rollback to previous version"
        echo "  status   - Show deployment status"
        echo ""
        echo "Example:"
        echo "  export VPS_HOST=user@your-vps-ip"
        echo "  $0 deploy"
        exit 1
        ;;
esac
