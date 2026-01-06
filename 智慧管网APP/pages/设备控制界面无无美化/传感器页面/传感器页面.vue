<template>
	<view class="container">
		<!-- 顶部标题栏 -->
		<view class="header-bar">
			<text class="header-title">智能设备监控系统</text>
		</view>
		
		<!-- 设备控制区域 -->
		<view class="control-section card-shadow">
			<view class="section-title">
				<text class="title-icon">⚙️</text>
				<text class="title-text">设备控制面板</text>
			</view>
			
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
						<text class="btn-icon">▶️</text>
						<text>前进</text>
					</button>
					<button class="rod-btn stop" @click="stopElectricRod"
							:disabled="electricRodStatus === '停止' && !isRodOperating">
						<text class="btn-icon">⏹️</text>
						<text>停止</text>
					</button>
					<button class="rod-btn backward" @click="moveBackward"
							:disabled="currentOperation === 'backward'">
						<text class="btn-icon">◀️</text>
						<text>后退</text>
					</button>
				</view>
			</view>
		</view>

		<!-- 环境监测区域 -->
		<view class="data-section card-shadow">
			<view class="section-title">
				<text class="title-icon">📊</text>
				<text class="title-text">环境监测数据</text>
			</view>
			
			<view class="data-grid">
				<view class="data-item">
					<text class="item-label">氧含量</text>
					<text class="item-value">{{ oxygenData }}</text>
					<text class="item-unit">%</text>
				</view>
				
				<view class="data-item">
					<text class="item-label">二氧化碳</text>
					<text class="item-value">{{ co2Data }}</text>
					<text class="item-unit">ppm</text>
				</view>
				
				<view class="data-item" :class="{ warn: waterData === '警告' }">
					<text class="item-label">水浸状态</text>
					<text class="item-value">{{ waterData }}</text>
				</view>
				
				<view class="data-item">
					<text class="item-label">温度</text>
					<text class="item-value">{{ tempData }}</text>
					<text class="item-unit">℃</text>
				</view>
				
				<view class="data-item">
					<text class="item-label">湿度</text>
					<text class="item-value">{{ humiData }}</text>
					<text class="item-unit">%</text>
				</view>
				
				<view class="data-item">
					<text class="item-label">噪音</text>
					<text class="item-value">{{ noiseData }}</text>
					<text class="item-unit">dB</text>
				</view>
			</view>
			
			<button class="refresh-btn" @click="getAllData">
				<text class="refresh-icon">🔄</text>
				<text>刷新数据</text>
			</button>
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
				deviceId: "1369327",
				at: "",
				oxygenData: "加载中...",
				co2Data: "加载中...",
				waterData: "加载中...",
				tempData: "加载中...",
				humiData: "加载中...",
				noiseData: "加载中...",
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
			
			// 获取本地存储的AccessToken
			this.at = uni.getStorageSync("AccessToken") || "";
			if (this.at) {
				this.getAllData();
			}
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
			},

			// 获取所有环境数据
			getAllData() {
				this.getOxygen();
				this.getCo2();
				this.getWater();
				this.getTemp();
				this.getHumi();
				this.getNoise();
			},
			
			// 获取氧含量
			getOxygen() {
				uni.request({
					url: "http://api.nlecloud.com/devices/1369327/datas?apitags=M_eryanghuatan",
					method: "GET",
					header: {
						"Content-Type": "application/json",
						AccessToken: this.at,
					},
					success: (res) => {
						console.log("氧含量数据：", res.data);
						if (res.data.Status === 0) {
							this.oxygenData =
								res.data.ResultObj.DataPoints[0].PointDTO[0].Value || "无数据";
						} else {
							this.oxygenData = "获取失败";
							uni.showToast({
								title: "获取氧含量失败",
								icon: "none",
							});
						}
					},
					fail: () => {
						this.oxygenData = "获取失败";
					},
				});
			},
			
			// 获取二氧化碳
			getCo2() {
				uni.request({
					url: "http://api.nlecloud.com/devices/1369327/datas?apitags=M_eryanghuatan2",
					method: "GET",
					header: {
						"Content-Type": "application/json",
						AccessToken: this.at,
					},
					success: (res) => {
						console.log("二氧化碳数据：", res.data);
						if (res.data.Status === 0) {
							this.co2Data =
								res.data.ResultObj.DataPoints[0].PointDTO[0].Value || "无数据";
						} else {
							this.co2Data = "获取失败";
							uni.showToast({
								title: "获取二氧化碳失败",
								icon: "none",
							});
						}
					},
					fail: () => {
						this.co2Data = "获取失败";
					},
				});
			},
			
			// 获取水浸传感器
			getWater() {
				uni.request({
					url: "http://api.nlecloud.com/devices/1369327/datas?apitags=M_sh",
					method: "GET",
					header: {
						"Content-Type": "application/json",
						AccessToken: this.at,
					},
					success: (res) => {
						console.log("水浸传感器数据：", res.data);
						if (res.data.Status === 0) {
							// 获取原始数值
							const value = res.data.ResultObj.DataPoints[0].PointDTO[0].Value;
							console.log("水浸原始值：", value);
							
							// 严格判断：1为警告，0为正常，其他值显示原始数据
							if (value === "1" || value === 1) {
								this.waterData = "警告";
								// 显示警告提示
								uni.showToast({
									title: "水浸警告！",
									icon: "none",
									image: "/static/warn.png"
								});
							} else if (value === "0" || value === 0) {
								this.waterData = "正常";
							} else {
								this.waterData = value || "未知状态";
							}
						} else {
							this.waterData = "获取失败";
							uni.showToast({
								title: "获取水浸状态失败",
								icon: "none",
							});
						}
					},
					fail: (err) => {
						console.error("水浸接口请求失败：", err);
						this.waterData = "获取失败";
					},
				});
			},
			
			// 获取温度
			getTemp() {
				uni.request({
					url: "http://api.nlecloud.com/devices/1369327/datas?apitags=M_shidu",
					method: "GET",
					header: {
						"Content-Type": "application/json",
						AccessToken: this.at,
					},
					success: (res) => {
						console.log("温度数据：", res.data);
						if (res.data.Status === 0) {
							this.tempData =
								res.data.ResultObj.DataPoints[0].PointDTO[0].Value || "无数据";
						} else {
							this.tempData = "获取失败";
							uni.showToast({
								title: "获取温度失败",
								icon: "none",
							});
						}
					},
					fail: () => {
						this.tempData = "获取失败";
					},
				});
			},
			
			// 获取湿度
			getHumi() {
				uni.request({
					url: "http://api.nlecloud.com/devices/1369327/datas?apitags=M_shidu",
					method: "GET",
					header: {
						"Content-Type": "application/json",
						AccessToken: this.at,
					},
					success: (res) => {
						console.log("湿度数据：", res.data);
						if (res.data.Status === 0) {
							this.humiData =
								res.data.ResultObj.DataPoints[0].PointDTO[0].Value || "无数据";
						} else {
							this.humiData = "获取失败";
							uni.showToast({
								title: "获取湿度失败",
								icon: "none",
							});
						}
					},
					fail: () => {
						this.humiData = "获取失败";
					},
				});
			},
			
			// 获取噪音
			getNoise() {
				uni.request({
					url: "http://api.nlecloud.com/devices/1369327/datas?apitags=M_zaoyin",
					method: "GET",
					header: {
						"Content-Type": "application/json",
						AccessToken: this.at,
					},
					success: (res) => {
						console.log("噪音数据：", res.data);
						if (res.data.Status === 0) {
							this.noiseData =
								res.data.ResultObj.DataPoints[0].PointDTO[0].Value || "无数据";
						} else {
							this.noiseData = "获取失败";
							uni.showToast({
								title: "获取噪音失败",
								icon: "none",
							});
						}
					},
					fail: () => {
						this.noiseData = "获取失败";
					},
				});
			},
		}
	}
</script>

<style>
	.container {
		padding: 0;
		background-color: #f0f2f5;
		min-height: 100vh;
	}

	/* 顶部标题栏 */
	.header-bar {
		background: linear-gradient(135deg, #007aff 0%, #5ac8fa 100%);
		padding: 40rpx 30rpx 20rpx;
		text-align: center;
		border-bottom-left-radius: 30rpx;
		border-bottom-right-radius: 30rpx;
		margin-bottom: 20rpx;
		box-shadow: 0 4rpx 12rpx rgba(0, 0, 0, 0.1);
	}

	.header-title {
		font-size: 38rpx;
		font-weight: bold;
		color: white;
		text-shadow: 0 2rpx 4rpx rgba(0, 0, 0, 0.1);
	}

	.section-title {
		display: flex;
		align-items: center;
		font-size: 32rpx;
		font-weight: bold;
		color: #2d3748;
		margin-bottom: 30rpx;
		padding-bottom: 15rpx;
		border-bottom: 2rpx solid #e8f4f8;
	}

	.title-icon {
		font-size: 36rpx;
		margin-right: 15rpx;
	}

	.title-text {
		flex: 1;
	}

	.control-section, .data-section {
		background: white;
		border-radius: 20rpx;
		padding: 30rpx;
		margin: 20rpx;
	}

	.card-shadow {
		box-shadow: 0 8rpx 24rpx rgba(149, 157, 165, 0.1);
		transition: all 0.3s ease;
	}

	.card-shadow:active {
		transform: translateY(2rpx);
		box-shadow: 0 4rpx 12rpx rgba(149, 157, 165, 0.1);
	}

	.control-item {
		display: flex;
		justify-content: space-between;
		align-items: center;
		padding: 25rpx 0;
		border-bottom: 1rpx solid #f5f5f5;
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
		font-size: 30rpx;
		font-weight: 600;
		color: #2d3748;
		margin-bottom: 8rpx;
	}

	.status-text {
		font-size: 24rpx;
	}

	.status-on {
		color: #48bb78;
		font-weight: 500;
	}

	.status-off {
		color: #718096;
	}

	/* 横向排列的按钮布局 */
	.rod-buttons-horizontal {
		display: flex;
		justify-content: space-between;
		gap: 15rpx;
		width: 100%;
	}

	.rod-btn {
		flex: 1;
		padding: 25rpx 15rpx;
		border-radius: 15rpx;
		font-size: 28rpx;
		font-weight: bold;
		border: none;
		color: white;
		transition: all 0.2s ease;
		display: flex;
		align-items: center;
		justify-content: center;
	}

	.btn-icon {
		margin-right: 8rpx;
		font-size: 24rpx;
	}

	.rod-btn:active {
		transform: scale(0.98);
	}

	.rod-btn:disabled {
		opacity: 0.6;
		cursor: not-allowed;
	}

	.forward {
		background: linear-gradient(135deg, #48bb78 0%, #38a169 100%);
	}

	.stop {
		background: linear-gradient(135deg, #ed8936 0%, #dd6b20 100%);
	}

	.backward {
		background: linear-gradient(135deg, #e53e3e 0%, #c53030 100%);
	}

	/* 环境数据样式 */
	.data-grid {
		display: grid;
		grid-template-columns: repeat(2, 1fr);
		gap: 20rpx;
	}

	.data-item {
		display: flex;
		flex-direction: column;
		padding: 25rpx;
		background: linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%);
		border-radius: 15rpx;
		position: relative;
		overflow: hidden;
		transition: all 0.2s ease;
	}

	.data-item:before {
		content: '';
		position: absolute;
		top: 0;
		left: 0;
		width: 6rpx;
		height: 100%;
		background: #007aff;
	}

	.data-item:active {
		transform: translateY(2rpx);
	}

	.data-item.warn {
		background: linear-gradient(135deg, #fff5f5 0%, #fed7d7 100%);
	}

	.data-item.warn:before {
		background: #e53e3e;
	}

	.item-label {
		font-size: 26rpx;
		color: #718096;
		margin-bottom: 10rpx;
	}

	.item-value {
		font-size: 36rpx;
		color: #2d3748;
		font-weight: 600;
	}

	.item-unit {
		font-size: 24rpx;
		color: #718096;
		margin-top: 5rpx;
	}

	/* 警告状态样式 */
	.warn .item-value {
		color: #e53e3e;
	}

	.refresh-btn {
		margin-top: 30rpx;
		background: linear-gradient(135deg, #007aff 0%, #5ac8fa 100%);
		color: #fff;
		border-radius: 15rpx;
		height: 88rpx;
		line-height: 88rpx;
		font-size: 30rpx;
		width: 100%;
		border: none;
		display: flex;
		align-items: center;
		justify-content: center;
		box-shadow: 0 4rpx 12rpx rgba(0, 122, 255, 0.2);
		transition: all 0.2s ease;
	}

	.refresh-icon {
		margin-right: 10rpx;
		font-size: 26rpx;
	}

	.refresh-btn:active {
		transform: scale(0.98);
		box-shadow: 0 2rpx 8rpx rgba(0, 122, 255, 0.2);
	}
</style>