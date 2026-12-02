# XIAO ESP32C3 + 左右脚六轴输入

这是在当前 main 代码上新增的独立输入适配层，未更换角色、表情、软体物理或主题道具。

## 现在的一块板如何使用

1. 在本目录运行 `npm run pet`。桌宠右键 → **脚部传感器 · 连接 / 校准**。
2. 选择 XIAO 对应 COM 口，选择这一块绑定左脚还是右脚，点击连接。另一侧保持未连接，不模拟第二只脚。
3. 把传感器固定在脚面 / 脚踏板上，板子平放、Z 轴朝上，静止约一秒。面板显示“已校准 · 静止”后才能产生动作。
4. 抬脚、压低脚尖或向侧面倾斜会触发原来的动作激活事件；回到静止平放姿态后释放。左右倾斜影响身体摆动，前后倾斜影响轻微空间运动，转脚会产生旋转动作。
5. 安装方向不同时展开设置，调整 0/90/180/270° 或反转方向，再点击应用并重新校准。动作阈值可调 8–24°。

桌宠默认关闭全局 A/L。右键勾选“键盘调试 A / L”会先断开传感器，再启用键盘。预览页与活动页右下角也有连接面板（Chrome / Edge USB 串口，localhost 安全上下文）；连接传感器后禁用脚部键盘映射。鼠标、换装等功能保留。

右键“用脚玩 · 打开活动窗口”会打开带相同 Electron 输入桥的活动页：脚部倾斜映射上下左右，绕 Z 轴快速转脚触发旋转，左右交替动作接入原来的蓄力逻辑。一个动作回到中立后才可再次触发方向，持续倾斜不会无限刷动作。单只脚不能完成双脚交替组合。

六轴传感器测的是加速度与角速度，无法知道脚底压力或是否接触地面。这里的 `down` 表示**检测到动作 / 倾斜并保持激活**，不代表压力开关按下；静止垂直施力可能完全测不到。没有磁力计，不提供绝对航向角。

静止校准会估计陀螺仪偏置和本机模块的静止重力幅值，不强制廉价模块恰好输出 1.000g；滤波使用重力向量，因此平面内转向和正反安装不会产生欧拉角跳变。安装到脚上后仍需重新校准，并根据面板实际方向调整反转设置。

## 第二块的两种接法

### 一块 XIAO 接两个传感器

使用 `firmware/xiao_dual_gy521/xiao_dual_gy521.ino`：

| XIAO ESP32C3 | 左模块 | 右模块 |
| --- | --- | --- |
| 3V3 | VCC | VCC |
| GND | GND、AD0 | GND |
| D4 / GPIO6 | SDA | SDA |
| D5 / GPIO7 | SCL | SCL |
| 3V3 | — | AD0 |

左侧 I²C 地址 0x68，右侧 0x69；INT / XDA / XCL 不接。断电后改接线。模块供电电路须支持 3.3V，并确认 SDA/SCL 上拉为 3.3V 电平。两块同地址不能在同一总线上区分。

固件使用 Arduino 自带 Wire，不需要额外 MPU 库。支持 WHO_AM_I 为 0x68 或 0x70 的兼容芯片；其他 ID 明确报错。每个模块独立失败重试，不因为缺少右侧就停止左侧采样。115200 波特、每个传感器 50 Hz，±4g 与 ±500°/s。

Arduino IDE：选择 `XIAO_ESP32C3`，启用 `USB CDC On Boot`，关闭串口监视器与桌宠串口连接后上传。当前连接板已有 DA1 固件，可先直接使用，**接入桌宠本身不要求重新烧录**。

### 两块 XIAO 各接一块传感器

继续使用各自现有 DA1 固件：先连接第一串口绑定左脚，再选择第二串口绑定右脚，点击“连接另一只脚”。不复制另一侧信号。单串口 DA2 双模块与双串口 DA1 均由同一引擎处理；不能把多个设备绑定到同一侧。

## 数据与故障处理

兼容本机原有带 CRC 的 DA1 协议；DA2 增加物理地址：

```text
DA1,boot_hex8,seq,device_us,ax_g,ay_g,az_g,gx_dps,gy_dps,gz_dps*CRC16
DA2,boot_hex8,68或69,seq,device_us,ax_g,ay_g,az_g,gx_dps,gy_dps,gz_dps*CRC16
```

CRC 为星号之前 ASCII 的 CRC-16/CCITT-FALSE。严格拒绝校验错误、非法数值、重复和乱序帧。仅经过验证的真实采样可以进入校准和运动检测。设备重启、断连、重校准会释放动作并清除激活状态；超过 500ms 未收到有效帧会在下一次 200ms 检查中释放对应脚，重新接收后重新校准。没有自动猜测或打开所有 COM 口。

若显示 `IMU read failed` / `not found`，此时没有可用动作数据：检查供电、共地、D4/D5、AD0 与连接牢固程度。界面直接展示板子诊断信息，不用模拟动作掩盖故障。串口被占用时先关闭 Arduino 串口监视器或其他读取程序，再连接。

## 开发验证

```powershell
npm test
npm run build
npm run pet:start
# 已知 COM5 是目标板时，也可启动并打开输入设置：
.\node_modules\electron\dist\electron.exe . --imu-port=COM5
```

`imu-input.test.mjs` 用合成采样验证滤波、静止校准、噪声、激活/释放、旋转、双脚独立、乱序、重启和超时。`imu-serial.test.mjs` 用假的串口进程验证 DA1 双串口、DA2 单串口、分包与断开；这些测试不能替代真实硬件动作验收。

代码分工：`imu-input.js` 为纯输入引擎；`desktop/imu-serial.*` 为 Windows 串口桥；`foot-input.js` 为桌宠/网页统一适配；`imu-settings.*` / `input.html` 为连接与校准 UI。桌宠和活动页通过原有输入接口消费事件，不新增身体物理系统。

引脚依据 [Seeed 官方引脚表](https://wiki.seeedstudio.com/XIAO_ESP32C3_Getting_Started/)，I²C 调用依据 [Espressif Wire 文档](https://docs.espressif.com/projects/arduino-esp32/en/latest/api/i2c.html)，串口依据 [Microsoft SerialPort 文档](https://learn.microsoft.com/en-us/dotnet/api/system.io.ports.serialport)。寄存器参考 [TDK MPU-6050 Register Map](https://invensense.tdk.com/wp-content/uploads/2015/02/MPU-6000-Register-Map.pdf)，兼容 ID 参考 [Linux MPU 驱动](https://kernel.googlesource.com/pub/scm/linux/kernel/git/torvalds/linux/+/1334d2a3b3235d062e5e1f51aebe7a64ed57cf72/drivers/iio/imu/inv_mpu6050/inv_mpu_iio.h)。
