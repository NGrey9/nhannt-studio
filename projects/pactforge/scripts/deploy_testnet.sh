#!/usr/bin/env bash
# PactForge — 3-Step Live Gno.land Testnet Deployment Script (Onyx / onyx-1)
# Verified against Gno v1.8.1 (exact gas & storage deposit budgets tested on gnodev).
#
# Prerequisites:
#   1. Install gnokey v1.8.1+ (https://github.com/gnolang/gno/releases/tag/v1.8.1)
#   2. Fund your deployer key with >= 15 GNOT via https://faucet.gno.land (Onyx Testnet)
#      Default local deployer key address (if using ~/.config/gno-pactforge):
#      g1zn847whr4mun32c6ggprncczzlat5ejmcksgxq
#
# Usage:
#   KEY_NAME=pactforge_deployer GNO_HOME=~/.config/gno-pactforge ./scripts/deploy_testnet.sh
set -euo pipefail

KEY_NAME="${KEY_NAME:-pactforge_deployer}"
GNO_HOME="${GNO_HOME:-$HOME/.config/gno-pactforge}"
CHAIN_ID="${CHAIN_ID:-onyx-1}"
RPC_URL="${RPC_URL:-https://rpc.onyx.testnets.gno.land:443}"
GNOKEY="${GNOKEY:-gnokey}"

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
STAGE_DIR="$(mktemp -d)"
trap 'rm -rf "$STAGE_DIR"' EXIT

DEPLOYER_ADDR="$("$GNOKEY" list -home "$GNO_HOME" | grep -E "(^|[[:space:]])${KEY_NAME}[[:space:]]" | grep -oE 'g1[a-z0-9]{38}' | head -n 1)"
if [[ -z "$DEPLOYER_ADDR" ]]; then
  echo "ERROR: Key '$KEY_NAME' not found in GNO_HOME='$GNO_HOME'."
  echo "Create one with: $GNOKEY add $KEY_NAME -home $GNO_HOME"
  exit 1
fi

PKG_MATH="gno.land/p/${DEPLOYER_ADDR}/pactmath"
PKG_ESCROW="gno.land/r/${DEPLOYER_ADDR}/escrow"

echo "=== PactForge Live Testnet Deployment ==="
echo "Chain ID:      $CHAIN_ID"
echo "RPC Endpoint:  $RPC_URL"
echo "Deployer:      $DEPLOYER_ADDR"
echo "Pure Package:  $PKG_MATH"
echo "Escrow Realm:  $PKG_ESCROW"
echo ""

# Check balance before broadcasting.
echo "[Check] Querying deployer balance..."
"$GNOKEY" query "bank/balances/${DEPLOYER_ADDR}" -remote "$RPC_URL" || true
echo ""

# Prepare clean deploy staging copies (exclude *_test.gno, bind namespace to deployer address).
cp -r "$ROOT_DIR/contracts/p/pactmath" "$STAGE_DIR/pactmath"
cp -r "$ROOT_DIR/contracts/r/escrow" "$STAGE_DIR/escrow"
rm -f "$STAGE_DIR/pactmath/"*_test.gno "$STAGE_DIR/escrow/"*_test.gno
sed -i "s|gno.land/p/pactforge/pactmath|${PKG_MATH}|g" "$STAGE_DIR/pactmath/gnomod.toml" "$STAGE_DIR/escrow/"*.gno
sed -i "s|gno.land/r/pactforge/escrow|${PKG_ESCROW}|g" "$STAGE_DIR/escrow/gnomod.toml" "$STAGE_DIR/escrow/"*.gno

# Step 1: Deploy Pure Math & Reputation Package (pactmath)
echo "[1/3] Deploying pure package: $PKG_MATH"
"$GNOKEY" maketx addpkg \
  -pkgpath "$PKG_MATH" \
  -pkgdir "$STAGE_DIR/pactmath" \
  -gas-fee 1000000ugnot \
  -gas-wanted 25000000 \
  -max-deposit 10000000ugnot \
  -broadcast \
  -chainid "$CHAIN_ID" \
  -remote "$RPC_URL" \
  -home "$GNO_HOME" \
  "$KEY_NAME"

# Step 2: Deploy Core Milestone Escrow & Arbiter Realm (escrow)
echo "[2/3] Deploying core realm: $PKG_ESCROW"
"$GNOKEY" maketx addpkg \
  -pkgpath "$PKG_ESCROW" \
  -pkgdir "$STAGE_DIR/escrow" \
  -gas-fee 1000000ugnot \
  -gas-wanted 80000000 \
  -max-deposit 30000000ugnot \
  -broadcast \
  -chainid "$CHAIN_ID" \
  -remote "$RPC_URL" \
  -home "$GNO_HOME" \
  "$KEY_NAME"

# Step 3: Verify live Render() on-chain via vm/qrender
echo "[3/3] Verifying live Render() on $CHAIN_ID..."
"$GNOKEY" query vm/qrender -data "${PKG_ESCROW}:?view=stats" -remote "$RPC_URL"

echo ""
echo "=== Deployment Complete! ==="
echo "Live gnoweb URL:  https://onyx.testnets.gno.land/r/${DEPLOYER_ADDR}/escrow"
echo "Explorer URL:     https://gnoscan.io/realms/details?path=${PKG_ESCROW}&type=onyx"
