
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"

cd "$ROOT_DIR"

if [ ! -f .env ]; then
    echo "ERROR: .env file not found"
    exit 1
fi

echo "=========================================="
echo "          BIZOS BACKEND SERVER"
echo "=========================================="

echo "[1/2] Loading environment variables..."

set -a
source .env
set +a

echo "[2/2] Starting Spring Boot..."

cd "$ROOT_DIR/server"

exec ./mvnw spring-boot:run
