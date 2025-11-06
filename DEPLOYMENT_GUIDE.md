# Deployment Guide for Multiplayer Drawing Game

## Option 1: Heroku (Recommended - Easiest)

### Prerequisites
- Git installed
- Heroku account (free tier available)
- Heroku CLI installed

### Steps:

1. **Install Heroku CLI**
   ```bash
   # Download from: https://devcenter.heroku.com/articles/heroku-cli
   ```

2. **Login to Heroku**
   ```bash
   heroku login
   ```

3. **Create Heroku App**
   ```bash
   heroku create your-drawing-game
   ```

4. **Create system.properties file** (tells Heroku which Java version to use)
   ```properties
   java.runtime.version=17
   ```

5. **Create Procfile** (tells Heroku how to run your app)
   ```
   web: java -Dserver.port=$PORT -jar target/multiPlayerGame-0.0.1-SNAPSHOT.jar
   ```

6. **Update application.properties** (use PORT environment variable)
   ```properties
   server.port=${PORT:8085}
   ```

7. **Deploy**
   ```bash
   git add .
   git commit -m "Prepare for Heroku deployment"
   git push heroku main
   ```

8. **Open your app**
   ```bash
   heroku open
   ```

### Cost: **FREE** (with some limitations)

---

## Option 2: Railway.app (Modern Alternative)

### Steps:

1. **Go to railway.app and sign up**

2. **Click "New Project" → "Deploy from GitHub repo"**

3. **Select your repository**

4. **Railway auto-detects Spring Boot**
   - No configuration needed!
   - Auto-generates domain

5. **Set environment variables** (if needed)
   ```
   SPRING_PROFILES_ACTIVE=prod
   ```

### Cost: **FREE** for hobbyists

---

## Option 3: Render.com

### Steps:

1. **Sign up at render.com**

2. **Create New Web Service**

3. **Connect your Git repository**

4. **Configure:**
   - Environment: `Java`
   - Build Command: `mvn clean package`
   - Start Command: `java -jar target/multiPlayerGame-0.0.1-SNAPSHOT.jar`

5. **Deploy!**

### Cost: **FREE** tier available

---

## Option 4: Google Cloud Platform (Free Tier)

### Using App Engine:

1. **Install Google Cloud SDK**

2. **Create app.yaml**
   ```yaml
   runtime: java17
   instance_class: F1
   
   entrypoint: java -jar target/multiPlayerGame-0.0.1-SNAPSHOT.jar
   
   env_variables:
     SPRING_PROFILES_ACTIVE: "prod"
   ```

3. **Deploy**
   ```bash
   gcloud app deploy
   ```

### Cost: **FREE** tier (limited)

---

## Option 5: Self-Hosted VPS (Most Control)

### Using DigitalOcean/Linode/AWS EC2:

1. **Create a VPS/Droplet** ($5-10/month)

2. **SSH into server**
   ```bash
   ssh root@your-server-ip
   ```

3. **Install Java 17**
   ```bash
   sudo apt update
   sudo apt install openjdk-17-jdk
   ```

4. **Install Maven**
   ```bash
   sudo apt install maven
   ```

5. **Clone your repository**
   ```bash
   git clone https://github.com/yourusername/your-repo.git
   cd your-repo
   ```

6. **Build the application**
   ```bash
   mvn clean package
   ```

7. **Run with systemd** (auto-restart on failure)
   
   Create `/etc/systemd/system/drawing-game.service`:
   ```ini
   [Unit]
   Description=Multiplayer Drawing Game
   After=network.target
   
   [Service]
   Type=simple
   User=root
   WorkingDirectory=/root/your-repo
   ExecStart=/usr/bin/java -jar /root/your-repo/target/multiPlayerGame-0.0.1-SNAPSHOT.jar
   Restart=always
   RestartSec=10
   
   [Install]
   WantedBy=multi-user.target
   ```
   
   Enable and start:
   ```bash
   sudo systemctl enable drawing-game
   sudo systemctl start drawing-game
   ```

8. **Setup Nginx reverse proxy** (optional, for custom domain)
   ```bash
   sudo apt install nginx
   ```
   
   Configure `/etc/nginx/sites-available/drawing-game`:
   ```nginx
   server {
       listen 80;
       server_name your-domain.com;
       
       location / {
           proxy_pass http://localhost:8085;
           proxy_http_version 1.1;
           proxy_set_header Upgrade $http_upgrade;
           proxy_set_header Connection "upgrade";
           proxy_set_header Host $host;
           proxy_set_header X-Real-IP $remote_addr;
       }
   }
   ```
   
   Enable:
   ```bash
   sudo ln -s /etc/nginx/sites-available/drawing-game /etc/nginx/sites-enabled/
   sudo nginx -t
   sudo systemctl restart nginx
   ```

### Cost: **$5-10/month**

---

## Comparison Table

| Platform | Difficulty | Cost | Best For |
|----------|-----------|------|----------|
| **Heroku** | ⭐ Easy | Free/$7/mo | Quick deployment, beginners |
| **Railway** | ⭐ Easy | Free | Modern UI, auto-detect |
| **Render** | ⭐⭐ Medium | Free/$7/mo | Simple setup, reliable |
| **GCP** | ⭐⭐⭐ Medium | Free tier | Google ecosystem |
| **VPS** | ⭐⭐⭐⭐ Hard | $5-10/mo | Full control, learning |

---

## Important Notes for Production

### 1. Update WebSocket Configuration

In `WebSocketConfig.java`, add your production domain:
```java
@Override
public void registerStompEndpoints(StompEndpointRegistry registry) {
    registry.addEndpoint("/ws")
        .setAllowedOrigins("http://localhost:8085", "https://your-app.herokuapp.com")
        .withSockJS();
}
```

### 2. Use Environment Variables

Update `application.properties`:
```properties
server.port=${PORT:8085}
spring.websocket.allowed-origins=${ALLOWED_ORIGINS:http://localhost:8085}
```

### 3. Add Production Profile

Create `application-prod.properties`:
```properties
# Production settings
logging.level.root=INFO
logging.level.com.multiplayer.game=INFO
```

---

## Recommended: Start with Heroku

For your first deployment, I recommend **Heroku** because:
- ✅ Easiest to set up
- ✅ Free tier available
- ✅ Good documentation
- ✅ Automatic HTTPS
- ✅ Good for learning

Once comfortable, you can migrate to other platforms or self-host.

---

## Need Help?

If you choose a platform and need specific help with deployment, let me know!

