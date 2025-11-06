@echo off
echo Downloading JavaScript libraries...

mkdir src\main\resources\static\js 2>nul

echo Downloading SockJS...
powershell -Command "Invoke-WebRequest -Uri 'https://cdn.jsdelivr.net/npm/sockjs-client@1.6.1/dist/sockjs.min.js' -OutFile 'src\main\resources\static\js\sockjs.min.js'"

echo Downloading STOMP...
powershell -Command "Invoke-WebRequest -Uri 'https://cdn.jsdelivr.net/npm/@stomp/stompjs@6.1.2/bundles/stomp.umd.min.js' -OutFile 'src\main\resources\static\js\stomp.min.js'"

echo Done! Libraries downloaded successfully.
pause

