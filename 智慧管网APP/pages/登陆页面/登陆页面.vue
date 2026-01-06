<template>
	<view class="login-container">
		<view class="login-card">
			<view class="login-header">
				<view class="logo">🏠</view>
				<view class="title">智慧家居管理系统</view>
				<view class="subtitle">欢迎登录</view>
			</view>

			<view class="form-group">
				<view class="input-container">
					<text class="label">用户名</text>
					<input class="input-field" type="text" v-model="name" placeholder="请输入用户名" />
				</view>
				
				<view class="input-container">
					<text class="label">密码</text>
					<input class="input-field" type="password" v-model="password" placeholder="请输入密码" />
				</view>
			</view>

			<view class="login-btn-container">
				<button class="login-btn" @click="show">登录</button>
			</view>
		</view>
	</view>
</template>

<script>
	export default {
		data() {
			return {
				name: "19838279307",
				password: "yv20051213"
			}
		},
		methods: {
			show() {
				uni.request({
					url: "http://api.nlecloud.com/Users/Login",
					method: 'POST',
					header: {
						'Content-Type': 'application/json'
					},
					data: {
						"Account": this.name,
						"Password": this.password,
						"IsRememberMe": false
					},

					success: (res) => {
						console.log(res);
						if(res.data.Status === 0){
							// 存储AccessToken到本地
							const accessToken = res.data.ResultObj.AccessToken;
							uni.setStorageSync('AccessToken', accessToken);
							console.log('AccessToken已存储:', accessToken);
							
							uni.showToast({
								title:"登录成功",
								icon:'success'
							})
							
							// 登录成功后跳转到设备管理页面
							setTimeout(()=>{
								uni.navigateTo({
									url:"/pages/设备管理页面/设备管理页面"
								})
							},1500)
						}else{
							uni.showToast({
								title:"登录失败",
								icon:'error'
							})
						}
					},
					fail: (err) => {
						console.log('登录请求失败:', err);
						uni.showToast({
							title:"网络错误",
							icon:'error'
						})
					}
				})
			}
		},
		onLoad() {
			// 页面加载时检查是否已有token，如果有则直接跳转
			const token = uni.getStorageSync('AccessToken');
			if(token) {
				console.log('检测到已登录，自动跳转...');
				uni.navigateTo({
					url:"/pages/设备管理页面/设备管理页面"
				})
			}
		}
	}
</script>

<style>
	.login-container {
		min-height: 100vh;
		background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
		display: flex;
		justify-content: center;
		align-items: center;
		padding: 40rpx;
	}

	.login-card {
		background: rgba(255, 255, 255, 0.95);
		border-radius: 30rpx;
		padding: 80rpx 60rpx;
		width: 100%;
		max-width: 600rpx;
		box-shadow: 0 20rpx 60rpx rgba(0, 0, 0, 0.15);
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

	.login-header {
		text-align: center;
		margin-bottom: 80rpx;
	}

	.logo {
		font-size: 100rpx;
		margin-bottom: 20rpx;
	}

	.title {
		font-size: 36rpx;
		color: #333;
		font-weight: 600;
		margin-bottom: 10rpx;
	}

	.subtitle {
		font-size: 28rpx;
		color: #666;
	}

	.form-group {
		margin-bottom: 60rpx;
		display: flex;
		flex-direction: column;
		align-items: center;
	}

	.input-container {
		margin-bottom: 40rpx;
		width: 100%;
		display: flex;
		flex-direction: column;
		align-items: center;
	}

	.label {
		display: block;
		font-size: 28rpx;
		color: #333;
		margin-bottom: 20rpx;
		font-weight: 500;
		width: 100%;
		text-align: center;
	}

	.input-field {
		width: 100%;
		height: 80rpx;
		border: 2rpx solid #e0e0e0;
		border-radius: 15rpx;
		padding: 0 30rpx;
		font-size: 28rpx;
		background: #f8f9fa;
		transition: all 0.3s ease;
		text-align: center;
	}

	.input-field:focus {
		border-color: #667eea;
		background: #fff;
		box-shadow: 0 0 0 4rpx rgba(102, 126, 234, 0.1);
	}

	.input-field::placeholder {
		color: #999;
		text-align: center;
	}

	.login-btn-container {
		margin-top: 20rpx;
		display: flex;
		justify-content: center;
	}

	.login-btn {
		width: 100%;
		height: 90rpx;
		background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
		color: white;
		border: none;
		border-radius: 15rpx;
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