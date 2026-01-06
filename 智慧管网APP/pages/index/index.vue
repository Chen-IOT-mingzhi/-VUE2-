<template>
  <view class="container">
    <view class="welcome-card">
      <view class="logo">
        <view class="logo-icon">🏠</view>
      </view>
      <view class="welcome-text">欢迎访问智慧家居管理系统</view>
      <view class="subtitle">智能生活，从家开始</view>
      <navigator url="/pages/登陆页面/登陆页面"" class="login-btn">去登录</navigator>
    </view>
  </view>
</template>

<script>
export default {
  data() {
    return {
      
    }
  },
  onLoad() {

  },
  methods: {

  }
}
</script>

<style>
.container {
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 40rpx;
}

.welcome-card {
  background: rgba(255, 255, 255, 0.95);
  border-radius: 30rpx;
  padding: 80rpx 60rpx;
  text-align: center;
  box-shadow: 0 20rpx 60rpx rgba(0, 0, 0, 0.15);
  width: 100%;
  max-width: 600rpx;
  animation: fadeIn 0.8s ease-out;
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(40rpx);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.logo {
  width: 160rpx;
  height: 160rpx;
  margin: 0 auto 40rpx;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border-radius: 50%;
  display: flex;
  justify-content: center;
  align-items: center;
  box-shadow: 0 10rpx 30rpx rgba(102, 126, 234, 0.4);
}

.logo-icon {
  font-size: 72rpx;
  color: white;
}

.welcome-text {
  font-size: 36rpx;
  color: #333;
  font-weight: 600;
  margin-bottom: 20rpx;
  line-height: 1.4;
}

.subtitle {
  font-size: 28rpx;
  color: #666;
  margin-bottom: 60rpx;
  line-height: 1.5;
}

.login-btn {
  display: inline-block;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  padding: 24rpx 60rpx;
  border-radius: 50rpx;
  text-decoration: none;
  font-size: 32rpx;
  font-weight: 500;
  box-shadow: 0 10rpx 30rpx rgba(102, 126, 234, 0.4);
  transition: all 0.3s ease;
}

.login-btn:active {
  transform: translateY(2rpx);
  box-shadow: 0 5rpx 15rpx rgba(102, 126, 234, 0.4);
}
</style>