# Quick Heroku Deployment Guide

## 🚀 Deploy Your Multiplayer Drawing Game to Heroku in 5 Minutes

### Prerequisites
- Git installed
- Heroku account (sign up at https://heroku.com - FREE)
- Heroku CLI installed (https://devcenter.heroku.com/articles/heroku-cli)

---

## Option 1: Automated Deployment (Easy)

### For Linux/Mac/WSL:

1. **Make the script executable:**
   ```bash
   chmod +x deploy-heroku.sh
   ```

2. **Run the deployment script:**
   ```bash
   ./deploy-heroku.sh
   ```

3. **Follow the prompts** and your app will be deployed!

---

## Option 2: Manual Deployment

### Step 1: Install Heroku CLI

**Windows:**
Download installer from: https://devcenter.heroku.com/articles/heroku-cli

**Mac:**
```bash
brew tap heroku/brew && brew install heroku
```

**Ubuntu/WSL:**
```bash
curl https://cli-assets.heroku.com/install.sh | sh
```

### Step 2: Login to Heroku

```bash
heroku login
```

This will open your browser to complete authentication.

### Step 3: Create Heroku App

```bash
# Option A: Let Heroku generate a name
heroku create

# Option B: Choose your own name
heroku create my-drawing-game
```

You'll see output like:
```
Creating ⬢ my-drawing-game... done
https://my-drawing-game.herokuapp.com/ | https://git.heroku.com/my-drawing-game.git
```

### Step 4: Build the Application

```bash
mvn clean package
```

Wait for build to complete (may take 1-2 minutes).

### Step 5: Initialize Git (if not already)

```bash
# Check if git is initialized
git status

# If not, initialize:
git init
git add .
git commit -m "Initial commit for Heroku"
```

### Step 6: Deploy to Heroku

```bash
# Deploy
git push heroku main

# Or if your default branch is master:
git push heroku master
```

Wait for deployment (may take 2-3 minutes). You'll see:
```
remote: -----> Launching...
remote:        Released v1
remote:        https://my-drawing-game.herokuapp.com/ deployed to Heroku
```

### Step 7: Open Your App

```bash
heroku open
```

Your game is now live! 🎉

---

## Useful Heroku Commands

### View Logs (Real-time)
```bash
heroku logs --tail
```

### Restart Application
```bash
heroku restart
```

### Check App Status
```bash
heroku ps
```

### Open App in Browser
```bash
heroku open
```

### View App Info
```bash
heroku info
```

### Set Environment Variables
```bash
heroku config:set VARIABLE_NAME=value
```

### View Environment Variables
```bash
heroku config
```

---

## Troubleshooting

### Issue: "No such app"
**Solution:** Make sure you're in the correct directory and the Heroku remote is set:
```bash
heroku git:remote -a your-app-name
```

### Issue: "Build failed"
**Solution:** Check build logs and ensure Maven builds locally:
```bash
mvn clean package
```

### Issue: "Application Error"
**Solution:** Check logs for details:
```bash
heroku logs --tail
```

Common causes:
- Port binding issue (fixed with `${PORT:8085}` in application.properties)
- Missing dependencies (check pom.xml)

### Issue: WebSocket not connecting
**Solution:** Make sure you're using `https://` and `wss://` (not `http://` and `ws://`) in production.

---

## Update Your App

After making changes:

```bash
# 1. Rebuild
mvn clean package

# 2. Commit changes
git add .
git commit -m "Your changes description"

# 3. Deploy
git push heroku main
```

---

## Free Tier Limitations

Heroku free tier includes:
- ✅ 550-1000 free dyno hours per month
- ✅ SSL certificate included
- ✅ Automatic subdomain (yourapp.herokuapp.com)
- ⚠️ App sleeps after 30 minutes of inactivity
- ⚠️ Limited to 512MB RAM

**Note:** App sleeping means first request after inactivity takes ~10-20 seconds.

---

## Upgrade to Hobby Dyno ($7/month)

Benefits:
- Never sleeps
- Custom domain support
- More RAM (1GB)

```bash
heroku ps:scale web=1:hobby
```

---

## Custom Domain Setup

### 1. Upgrade to Hobby tier or higher

### 2. Add your domain
```bash
heroku domains:add www.yourdomain.com
```

### 3. Configure DNS
Add CNAME record pointing to your Heroku app URL.

### 4. Enable SSL (automatic with Heroku)
```bash
heroku certs:auto:enable
```

---

## Environment-Specific Configuration

### Set Production Environment Variable
```bash
heroku config:set SPRING_PROFILES_ACTIVE=prod
```

### Create application-prod.properties
```properties
# Production logging (less verbose)
logging.level.root=INFO
logging.level.com.multiplayer.game=INFO

# Production WebSocket settings
spring.websocket.allowed-origins=${ALLOWED_ORIGINS:*}
```

---

## Monitoring

### View Metrics
```bash
heroku logs --tail
```

### Add New Relic (Free monitoring)
```bash
heroku addons:create newrelic:wayne
```

---

## Cost Optimization

### Free Tier Tips:
1. **Use it wisely** - 550 free hours = ~23 days if running 24/7
2. **Add payment method** - Get 1000 hours instead
3. **Stop when not needed:**
   ```bash
   heroku ps:scale web=0  # Stop
   heroku ps:scale web=1  # Start
   ```

---

## Next Steps

✅ Your app is deployed!
✅ Share the URL with friends: `https://your-app.herokuapp.com`
✅ Monitor with: `heroku logs --tail`

**Want better performance?** Consider upgrading to Hobby dyno or migrating to Railway.app/Render.com for better free tiers.

---

## Need Help?

- Heroku Docs: https://devcenter.heroku.com/
- Spring Boot on Heroku: https://devcenter.heroku.com/articles/deploying-spring-boot-apps-to-heroku
- Issues? Check logs: `heroku logs --tail`

Happy Drawing! 🎨✨

