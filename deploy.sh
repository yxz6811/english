#!/bin/zsh
set -euo pipefail
cd "$(dirname "$0")"

SSH=(ssh -p 41326 -o BatchMode=yes -o ConnectTimeout=15 -i "$HOME/.ssh/id_ed25519")
REMOTE=root@193.134.211.194
APP=/opt/shici/app
NODE=/opt/node-v24/bin/node

echo "检查语法…"
for f in server.mjs progress.mjs test.mjs public/*.js; do
  node --check "$f"
done

echo "上传文件…"
COPYFILE_DISABLE=1 rsync -az --delete \
  --exclude '.git' \
  --exclude '.DS_Store' \
  --exclude 'data' \
  --exclude 'bug.md' \
  --exclude 'deploy.sh' \
  -e "ssh -p 41326 -o BatchMode=yes -i $HOME/.ssh/id_ed25519" \
  ./ "$REMOTE:$APP/"

echo "在服务器上测试，通过后再重启…"
"${SSH[@]}" "$REMOTE" "bash -s" <<EOF
set -euo pipefail
chown -R root:root $APP
find $APP -type d -exec chmod 755 {} \\;
find $APP -type f -exec chmod 644 {} \\;
cd $APP
$NODE test.mjs
systemctl restart shici-english.service
sleep 0.4
systemctl is-active shici-english.service
curl -fsS -o /dev/null -w 'english:%{http_code}\\n' https://yangxizhe.com/english/
EOF

echo "已上线：https://yangxizhe.com/english/"
