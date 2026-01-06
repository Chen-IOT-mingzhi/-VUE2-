<template>
	<view class="container">
		<!-- 设备控制区域 -->
		<view class="control-section">
			<view class="section-title">设备控制面板</view>
			
			<!-- 警示灯控制 -->
			<view class="control-item">
				<view class="device-header">
					<text class="device-name">警示灯</text>
					<text class="status-text" :class="warningLightStatus ? 'status-on' : 'status-off'">
						{{ warningLightStatus ? '开启' : '关闭' }}
					</text>
				</view>
				<switch :checked="warningLightStatus" @change="switchWarningLight" color="#ff7900" />
			</view>

			<!-- 排风扇控制 -->
			<view class="control-item">
				<view class="device-header">
					<text class="device-name">排风扇</text>
					<text class="status-text" :class="fanStatus ? 'status-on' : 'status-off'">
						{{ fanStatus ? '开启' : '关闭' }}
					</text>
				</view>
				<switch :checked="fanStatus" @change="switchFan" color="#4cd964" />
			</view>

			<!-- 灯泡控制 -->
			<view class="control-item">
				<view class="device-header">
					<text class="device-name">灯泡</text>
					<text class="status-text" :class="lampStatus ? 'status-on' : 'status-off'">
						{{ lampStatus ? '开启' : '关闭' }}
					</text>
				</view>
				<switch :checked="lampStatus" @change="switchLamp" color="#ffd700" />
			</view>

			<!-- 电动推杆控制 -->
			<view class="control-item electric-rod">
				<view class="device-header">
					<text class="device-name">电动推杆</text>
					<text class="status-text" :class="electricRodStatusClass">
						{{ electricRodStatus }}
					</text>
				</view>
				<view class="rod-buttons-horizontal">
					<button class="rod-btn forward" @click="moveForward" 
							:disabled="currentOperation === 'forward'">
						前进
					</button>
					<button class="rod-btn stop" @click="stopElectricRod"
							:disabled="electricRodStatus === '停止' && !isRodOperating">
						停止
					</button>
					<button class="rod-btn backward" @click="moveBackward"
							:disabled="currentOperation === 'backward'">
						后退
					</button>
				</view>
			</view>
		</view>
	</view>
</template>

<script>
	export default {
		data() {
			return {
				warningLightStatus: false,
				fanStatus: false,
				lampStatus: false,
				electricRodStatus: '停止',
				isRodOperating: false,
				isRefreshing: false,
				refreshTimer: null,
				retryCount: 0,
				stableCount: 0,
				requiredStableCount: 2,
				maxRetryCount: 30,
				currentOperation: null,
				statusCheckTimer: null,
				isOperationInterrupted: false,
				deviceId: "1369327"
			}
		},
		computed: {
			electricRodStatusClass() {
				if (this.electricRodStatus.includes('前进')) return 'status-on';
				if (this.electricRodStatus.includes('后退')) return 'status-on';
				if (this.electricRodStatus === '停止') return 'status-off';
				return 'status-off';
			}
		},
		onLoad() {
			this.checkLoginStatus();
			this.refreshRodStatus();
			this.startAutoRefresh();
		},
		onUnload() {
			this.stopAutoRefresh();
			this.stopContinuousOperation();
		},
		methods: {
			// 启动自动刷新
			startAutoRefresh() {
				this.refreshTimer = setInterval(() => {
					if (!this.isRodOperating) {
						this.refreshRodStatus();
					}
				}, 10000);
			},
			
			// 停止自动刷新
			stopAutoRefresh() {
				if (this.refreshTimer) {
					clearInterval(this.refreshTimer);
					this.refreshTimer = null;
				}
			},

			// 停止持续操作
			stopContinuousOperation() {
				this.isOperationInterrupted = true;
				if (this.statusCheckTimer) {
					clearTimeout(this.statusCheckTimer);
					this.statusCheckTimer = null;
				}
				this.isRodOperating = false;
				this.currentOperation = null;
				this.retryCount = 0;
				this.stableCount = 0;
			},

			// 检查登录状态
			checkLoginStatus() {
				const token = uni.getStorageSync('AccessToken');
				if (!token) {
					uni.showToast({
						title: "请先登录",
						icon: "none"
					});
					setTimeout(() => {
						uni.navigateTo({
							url: '/pages/login/login'
						});
					}, 1500);
					return false;
				}
				return true;
			},

			// 获取AccessToken
			getAccessToken() {
				return uni.getStorageSync('AccessToken');
			},

			// 刷新电动推杆状态
			async refreshRodStatus() {
				if (this.isRefreshing) return;
				
				this.isRefreshing = true;
				
				try {
					const [forwardStatus, backwardStatus] = await Promise.all([
						this.queryDeviceStatus('M_qianjin'),
						this.queryDeviceStatus('M_houtui')
					]);
					
					if (forwardStatus === '1' && backwardStatus === '0') {
						this.electricRodStatus = '前进中';
					} else if (backwardStatus === '1' && forwardStatus === '0') {
						this.electricRodStatus = '后退中';
					} else if (forwardStatus === '0' && backwardStatus === '0') {
						this.electricRodStatus = '停止';
					} else {
						this.electricRodStatus = '状态异常';
					}
					
				} catch (error) {
					console.error('状态查询失败:', error);
				} finally {
					this.isRefreshing = false;
				}
			},

			// 查询设备状态
			queryDeviceStatus(apiTag) {
				return new Promise((resolve, reject) => {
					const token = this.getAccessToken();
					if (!token) {
						reject(new Error('未登录'));
						return;
					}

					uni.request({
						url: `http://api.nlecloud.com/devices/${this.deviceId}/datas?apitags=${apiTag}`,
						method: 'GET',
						header: {
							'Content-Type': 'application/json',
							"AccessToken": token
						},
						success: (res) => {
							if (res.data.Status === 0 && 
								res.data.ResultObj && 
								res.data.ResultObj.DataPoints && 
								res.data.ResultObj.DataPoints.length > 0) {
								
								const dataPoints = res.data.ResultObj.DataPoints[0].PointDTO;
								
								if (dataPoints && dataPoints.length > 0) {
									const latestData = dataPoints[dataPoints.length - 1];
									const value = latestData.Value;
									resolve(value);
								} else {
									resolve('0');
								}
							} else {
								resolve('0');
							}
						},
						fail: (err) => {
							reject(err);
						}
					});
				});
			},

			// 电动推杆前进
			async moveForward() {
				// 如果已经在前进中，不重复操作
				if (this.currentOperation === 'forward') {
					return;
				}
				
				// 停止之前的操作
				this.stopContinuousOperation();
				
				this.isRodOperating = true;
				this.currentOperation = 'forward';
				this.isOperationInterrupted = false;
				this.retryCount = 0;
				this.stableCount = 0;
				this.electricRodStatus = '前进中';
				
				uni.showToast({
					title: '开始前进',
					icon: 'none'
				});
				
				try {
					// 1. 先停止后退
					await this.sendCommand('M_houtui', '0');
					await new Promise(resolve => setTimeout(resolve, 300));
					
					// 2. 开始持续检查和发送前进命令
					this.startContinuousOperation('M_qianjin', '1', '前进');
					
				} catch (error) {
					console.error('前进初始化失败:', error);
					this.operationFailed('前进失败');
				}
			},

			// 电动推杆后退
			async moveBackward() {
				// 如果已经在后退中，不重复操作
				if (this.currentOperation === 'backward') {
					return;
				}
				
				// 停止之前的操作
				this.stopContinuousOperation();
				
				this.isRodOperating = true;
				this.currentOperation = 'backward';
				this.isOperationInterrupted = false;
				this.retryCount = 0;
				this.stableCount = 0;
				this.electricRodStatus = '后退中';
				
				uni.showToast({
					title: '开始后退',
					icon: 'none'
				});
				
				try {
					// 1. 先停止前进
					await this.sendCommand('M_qianjin', '0');
					await new Promise(resolve => setTimeout(resolve, 300));
					
					// 2. 开始持续检查和发送后退命令
					this.startContinuousOperation('M_houtui', '1', '后退');
					
				} catch (error) {
					console.error('后退初始化失败:', error);
					this.operationFailed('后退失败');
				}
			},

			// 开始持续操作
			async startContinuousOperation(apiTag, targetValue, operationName) {
				const checkStatus = async () => {
					// 检查是否被中断
					if (this.isOperationInterrupted || !this.isRodOperating) {
						return;
					}
					
					if (this.retryCount >= this.maxRetryCount) {
						this.operationFailed(`${operationName}失败`);
						return;
					}
					
					try {
						// 检查当前状态
						const currentStatus = await this.queryDeviceStatus(apiTag);
						
						if (currentStatus === targetValue) {
							// 状态正确，增加稳定计数
							this.stableCount++;
							
							// 检查是否达到稳定要求
							if (this.stableCount >= this.requiredStableCount) {
								this.retryCount = 0;
								this.stableCount = 0;
								uni.showToast({
									title: `${operationName}成功`,
									icon: 'success'
								});
								// 操作成功，停止持续检查
								this.isRodOperating = false;
								this.currentOperation = null;
								return;
							}
						} else {
							// 状态不正确，重置稳定计数，发送命令
							this.stableCount = 0;
							this.retryCount++;
							
							await this.sendCommand(apiTag, targetValue);
						}
						
					} catch (error) {
						console.error(`${operationName}状态检查失败:`, error);
						this.stableCount = 0;
						this.retryCount++;
					}
					
					// 继续检查（除非被中断）
					if (!this.isOperationInterrupted && this.isRodOperating) {
						this.statusCheckTimer = setTimeout(checkStatus, 500);
					}
				};
				
				// 开始第一次检查
				checkStatus();
			},

			// 操作失败处理
			operationFailed(message) {
				this.electricRodStatus = '操作失败';
				this.stopContinuousOperation();
				uni.showToast({
					title: message,
					icon: 'none'
				});
			},

			// 停止电动推杆
			async stopElectricRod() {
				// 停止持续操作
				this.stopContinuousOperation();
				
				this.electricRodStatus = '停止';
				
				try {
					await Promise.all([
						this.sendCommand('M_qianjin', '0'),
						this.sendCommand('M_houtui', '0')
					]);
					
					uni.showToast({
						title: '已停止',
						icon: 'success'
					});
					
				} catch (error) {
					console.error('停止操作失败:', error);
					this.electricRodStatus = '停止失败';
				}
			},

			// 其他设备控制方法
			switchWarningLight(event) {
				let flag = event.detail.value;
				this.warningLightStatus = flag;
				if (flag) {
					this.turnOnWarningLight();
				} else {
					this.turnOffWarningLight();
				}
			},

			switchFan(event) {
				let flag = event.detail.value;
				this.fanStatus = flag;
				if (flag) {
					this.turnOnFan();
				} else {
					this.turnOffFan();
				}
			},

			switchLamp(event) {
				let flag = event.detail.value;
				this.lampStatus = flag;
				if (flag) {
					this.turnOnLamp();
				} else {
					this.turnOffLamp();
				}
			},

			turnOnWarningLight() {
				this.sendCommand('M_jingshideng', '1', '警示灯开启成功', () => {
					this.warningLightStatus = true;
				});
			},

			turnOffWarningLight() {
				this.sendCommand('M_jingshideng', '0', '警示灯关闭成功', () => {
					this.warningLightStatus = false;
				});
			},

			turnOnFan() {
				this.sendCommand('M_paifengshan', '1', '排风扇开启成功', () => {
					this.fanStatus = true;
				});
			},

			turnOffFan() {
				this.sendCommand('M_paifengshan', '0', '排风扇关闭成功', () => {
					this.fanStatus = false;
				});
			},

			turnOnLamp() {
				this.sendCommand('M_dengpao', '1', '灯泡开启成功', () => {
					this.lampStatus = true;
				});
			},

			turnOffLamp() {
				this.sendCommand('M_dengpao', '0', '灯泡关闭成功', () => {
					this.lampStatus = false;
				});
			},

			// 统一的请求方法
			sendCommand(apiTag, value, successMsg = '', successCallback = null) {
				const token = this.getAccessToken();
				if (!token) {
					uni.showToast({
						title: "请先登录",
						icon: "none"
					});
					return Promise.reject(new Error('未登录'));
				}

				return new Promise((resolve, reject) => {
					uni.request({
						url: `http://api.nlecloud.com/Cmds?deviceId=${this.deviceId}&apiTag=${apiTag}`,
						method: 'POST',
						header: {
							'Content-Type': 'application/json',
							"AccessToken": token
						},
						data: value,
						success: (res) => {
							if (res.data.Status === 0) {
								if (successMsg) {
									uni.showToast({
										title: successMsg,
										icon: "success"
									});
								}
								if (successCallback) {
									successCallback();
								}
								resolve(res);
							} else {
								const errorMsg = `操作失败: ${res.data.Msg || '未知错误'}`;
								uni.showToast({
									title: errorMsg,
									icon: "none"
								});
								reject(new Error(errorMsg));
							}
						},
						fail: (err) => {
							uni.showToast({
								title: "网络错误",
								icon: "none"
							});
							reject(err);
						}
					});
				});
			}
		}
	}
</script>

<style>
	.container {
		padding: 20rpx;
		background-color: #f5f5f5;
		min-height: 100vh;
	}

	.section-title {
		font-size: 36rpx;
		font-weight: bold;
		color: #333;
		margin-bottom: 30rpx;
		padding-left: 20rpx;
		border-left: 8rpx solid #007aff;
	}

	.control-section {
		background: white;
		border-radius: 20rpx;
		padding: 30rpx;
		margin-bottom: 30rpx;
		box-shadow: 0 4rpx 12rpx rgba(0, 0, 0, 0.1);
	}

	.control-item {
		display: flex;
		justify-content: space-between;
		align-items: center;
		padding: 30rpx 0;
		border-bottom: 1rpx solid #eee;
	}

	.control-item:last-child {
		border-bottom: none;
	}

	.electric-rod {
		flex-direction: column;
		align-items: flex-start;
	}

	.device-header {
		display: flex;
		flex-direction: column;
		width: 100%;
		margin-bottom: 20rpx;
	}

	.device-name {
		font-size: 32rpx;
		font-weight: bold;
		color: #333;
		margin-bottom: 10rpx;
	}

	.status-text {
		font-size: 26rpx;
	}

	.status-on {
		color: #4cd964;
	}

	.status-off {
		color: #999;
	}

	/* 横向排列的按钮布局 */
	.rod-buttons-horizontal {
		display: flex;
		justify-content: space-between;
		gap: 20rpx;
		width: 100%;
	}

	.rod-btn {
		flex: 1;
		padding: 25rpx;
		border-radius: 12rpx;
		font-size: 30rpx;
		font-weight: bold;
		border: none;
		color: white;
		transition: all 0.2s ease;
	}

	.rod-btn:active {
		transform: scale(0.95);
	}

	.rod-btn:disabled {
		opacity: 0.5;
	}

	.forward {
		background: #4cd964;
	}

	.stop {
		background: #ff9500;
	}

	.backward {
		background: #ff3b30;
	}
</style>