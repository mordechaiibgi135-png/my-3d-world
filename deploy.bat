@echo off
chcp 65001 > nul
echo Building project...
call node build.js
echo Uploading to GitHub...
git add .
git commit -m "Update world"
git push
echo Done! Your live link will update in 30 seconds.
pause
