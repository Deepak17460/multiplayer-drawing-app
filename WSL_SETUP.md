# 🐧 WSL Setup Guide

## Running the Multiplayer Game Platform on Windows Subsystem for Linux

This guide will help you set up and run the application on WSL.

---

## Prerequisites

### 1. Enable WSL (if not already enabled)

```bash
# In Windows PowerShell (as Administrator)
wsl --install
```

Restart your computer if prompted.

### 2. Install Ubuntu (or your preferred Linux distro)

```bash
# In Windows PowerShell
wsl --install -d Ubuntu
```

---

## Quick Setup in WSL

### Step 1: Open WSL Terminal

Open your WSL terminal (Ubuntu) and navigate to your project:

```bash
cd "/mnt/c/Users/dekuma/OneDrive - ASSA ABLOY Group/Desktop/AlgoMaster/Playground/multiPlayerGame"
```

### Step 2: Install Java 17

```bash
# Update package list
sudo apt update

# Install Java 17
sudo apt install openjdk-17-jdk -y

# Verify installation
java -version
```

### Step 3: Install Maven

```bash
# Install Maven
sudo apt install maven -y

# Verify installation
mvn --version
```

### Step 4: Download JavaScript Libraries

```bash
# Make script executable
chmod +x download-libs.sh

# Run the download script
./download-libs.sh
```

### Step 5: Run the Application

#### Option A: Using the Run Script (Easiest)
```bash
# Make script executable
chmod +x run.sh

# Run the application
./run.sh
```

#### Option B: Using Maven Directly
```bash
# Build and run
mvn spring-boot:run
```

#### Option C: Build JAR and Run
```bash
# Build the JAR
mvn clean package

# Run the JAR
java -jar target/multiplayer-game-1.0.0.jar
```

---

## Access the Application

Once running, open your browser (in Windows) to:

```
http://localhost:8085
```

Or if you need to access from another machine on your network:

```
http://<your-wsl-ip>:8085
```

To find your WSL IP:
```bash
hostname -I
```

---

## Common Commands

### Start the Application
```bash
./run.sh
# or
mvn spring-boot:run
```

### Stop the Application
Press `Ctrl + C` in the terminal

### Build Only (without running)
```bash
mvn clean install
```

### Clean Build
```bash
mvn clean package
```

### Run in Background
```bash
nohup mvn spring-boot:run > app.log 2>&1 &
```

### Check Running Java Processes
```bash
ps aux | grep java
```

### Kill Java Process (if needed)
```bash
# Find process ID
ps aux | grep java

# Kill by PID
kill -9 <PID>
```

---

## Troubleshooting

### Issue: "Permission denied" when running scripts

**Solution:**
```bash
chmod +x download-libs.sh run.sh
```

### Issue: Port 8085 already in use

**Solution 1:** Kill the process using port 8085
```bash
# Find process on port 8085
lsof -i :8085

# Kill it
kill -9 <PID>
```

**Solution 2:** Change the port
Edit `src/main/resources/application.properties`:
```properties
server.port=8086
```

### Issue: Maven not found after installation

**Solution:**
```bash
# Reload shell configuration
source ~/.bashrc

# Or restart WSL
exit
# Then reopen WSL
```

### Issue: Cannot access localhost:8085 from Windows browser

**Solution:**
1. Check if application is running in WSL
2. Use WSL IP instead: `http://<wsl-ip>:8085`
3. Or configure port forwarding:
```bash
# In Windows PowerShell (as Administrator)
netsh interface portproxy add v4tov4 listenport=8085 listenaddress=0.0.0.0 connectport=8085 connectaddress=<WSL-IP>
```

### Issue: Slow file access in WSL

**Recommendation:**
For better performance, copy the project to WSL's native filesystem:

```bash
# Navigate to WSL home
cd ~

# Create a directory
mkdir -p projects

# Copy project
cp -r "/mnt/c/Users/dekuma/OneDrive - ASSA ABLOY Group/Desktop/AlgoMaster/Playground/multiPlayerGame" ~/projects/

# Navigate to it
cd ~/projects/multiPlayerGame
```

---

## Development Workflow

### Using VS Code with WSL

1. Install "Remote - WSL" extension in VS Code
2. Open WSL terminal
3. Navigate to project directory
4. Run: `code .`
5. VS Code will open the project in WSL mode

### Hot Reload

Spring Boot DevTools is included for hot reload:
- Java changes: Rebuild project (IDE or `mvn compile`)
- Frontend changes: Refresh browser

### Viewing Logs

```bash
# Real-time logs
tail -f logs/spring.log

# Or if running in foreground, logs appear in terminal
```

---

## Performance Tips

1. **Use WSL 2** (not WSL 1) for better performance
   ```bash
   wsl --set-version Ubuntu 2
   ```

2. **Store project in WSL filesystem** (not /mnt/c/)
   - Much faster file I/O
   - Better for development

3. **Allocate more memory to WSL** (if needed)
   Create `C:\Users\<YourUser>\.wslconfig`:
   ```ini
   [wsl2]
   memory=4GB
   processors=2
   ```

---

## Alternative: Using Docker (Advanced)

If you prefer Docker:

```bash
# Install Docker in WSL
sudo apt install docker.io -y

# Create Dockerfile (provided separately if needed)
# Build and run with Docker
```

---

## Testing Multiple Players

To test locally:

1. Run the application
2. Open multiple browser windows/tabs
3. Each tab = different player
4. Test with:
   - Chrome (normal + incognito)
   - Firefox
   - Edge
   - Different devices on same network

---

## Firewall Configuration

If testing from other devices on your network:

```bash
# Allow port 8085 in WSL (usually not needed)
sudo ufw allow 8085

# In Windows Firewall (PowerShell as Administrator)
New-NetFirewallRule -DisplayName "Spring Boot App" -Direction Inbound -LocalPort 8085 -Protocol TCP -Action Allow
```

---

## Useful WSL Commands

```bash
# Check WSL version
wsl --list --verbose

# Shutdown WSL
wsl --shutdown

# Update WSL
wsl --update

# Check disk usage
df -h

# Check memory usage
free -h
```

---

## Environment Variables (Optional)

```bash
# Edit ~/.bashrc
nano ~/.bashrc

# Add environment variables
export JAVA_HOME=/usr/lib/jvm/java-17-openjdk-amd64
export PATH=$JAVA_HOME/bin:$PATH

# Reload
source ~/.bashrc
```

---

## Next Steps

1. ✅ Install Java and Maven
2. ✅ Download JavaScript libraries
3. ✅ Run the application
4. 🎮 Open browser to http://localhost:8085
5. 🎨 Start playing!

---

## 🎮 Ready to Play!

Your multiplayer game platform is now running on WSL!

For detailed game instructions, see `README.md`

For general setup help, see `SETUP.md`

---

**Happy Gaming! 🚀**

