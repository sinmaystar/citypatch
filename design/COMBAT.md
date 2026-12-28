# 《CityPatch》战斗手感逐帧指南

> 归档手感笔记。早期群岛战役仅存于本地归档，当前版从新加坡标题页选择「自由飞行」。

先看静音慢放。拳头碰到对手时，对手的肩有没有转开？枪口还在掩体后时，弹着落在哪里？战机已经转过弯，旧尾迹还留在原来的空域吗？再开声音以原速看一遍。能从动作预判结果，能从声音分辨结果，战斗才有说服力。

## 九段回放先看这些帧

归档的动作脚本每秒推进 60 次，每段从第 0 帧算起。下表取自这轮调校的回放数据。为观察连续受击，测试给单独布置的重卫设置了 225 点生命值（枪战）或 169 点生命值（近战）。徒手和弯刀两段都在第 9 帧开始按攻击。这里的帧号不能直接套到普通关卡。

| 片段 | 段内帧号 | 放大观察 |
|---|---|---|
| 冲锋枪 | 15、21、27，再看 45 到 62 | 连射时枪身与准星各自回正。松开再按，比较第二串第一枪的抬升和音头。 |
| 狙击 | 19 到 22 | 第 20 帧扣血。观察镜内命中点与随后发生的镜头上抬，别把回弹后的准星当作弹着。 |
| 徒手 | 15、32、55 | 直拳、摆拳、踢击各扣一次血。对照版原为 15、33、57。盯住支撑脚和受击肩，不要只看火星。 |
| 弯刀 | 16、39、67 | 横切、回斩、下劈。第三击后继续看刀尖的去向和髋部回收。 |
| 闪避反击 | 23、30、66 | 先按翻滚，随后才触发精准闪避。第 66 帧第一刀从 169 扣到 69，第二刀恢复普通伤害。 |
| 空中截击 | 34 到 106，接着看 121 以后 | 按住导弹键，观察锁定环、挂架、尾焰和击落先后。再看加力转弯时近岸与远山的相对位移。 |
| 诱饵弹 | 77、91、104 | 切回外景后按干扰，看两翼分批亮起，烟迹在身后展开。这一段展示主动施放，反制是否成功请看连续空战的来袭倒计时。 |
| 原地弹反 | 24、30、48 | 面向重卫按 K，格开正面的一击。第 48 帧第一刀命中。这个操作没有翻滚位移。 |
| 冲锋枪换弹 | 12、26、59、71、86 | 开始换弹后依次听卸匣、入匣、拉机声。第 86 帧弹数更新为 32。 |

## “狼时间”指哪一种

| 名称 | 触发条件 | 《CityPatch》的选择 |
|---|---|---|
| [郊狼时间 / 土狼时间 · Coyote Time](https://maddymakesgames.com/articles/celeste_and_forgiveness/) | 刚离开台沿，晚按跳跃也有效。 | 离地后保留约 85 毫秒起跳机会。另有 **输入缓冲** Jump Buffering，落地前约 90 毫秒按下跳跃可以先记住。两者都不改变时间流速。 |
| [子弹时间 · Bullet Time](https://support.rockstargames.com/articles/6mgfz9AeJqbn3vsyCiMSxH/what-is-bullet-time-and-how-can-i-use-it-to-my-advantage) | 以《马克思·佩恩》为例，场景减速，玩家仍能实时瞄准。 | 狙击开镜只收窄视场角并改变转向灵敏度。游戏没有独立的主动慢放键。 |
| [魔女时间 · Witch Time](https://www.nintendo.com/eu/media/downloads/games_8/emanuals/wii_u_6/bayonetta/ElectronicManual_WiiU_Bayonetta_EN.pdf#page=19) | 《猎天使魔女》在攻击即将命中时闪避，获得一段慢动作优势。 | 本作的**精准闪避**采用相近思路。翻滚前约 170 毫秒内，攻击须实际威胁到当前位置或刚让出的身位。敌人与来袭弹体的运动先降到约四分之一速，在 0.85 秒窗口末段平滑恢复。玩家转向和翻滚保持原速。 |

[弹反 Parry](https://blog.playstation.com/2024/08/28/new-clair-obscur-expedition-33-gameplay-fighting-and-exploring-the-flying-waters-region/) 需要预判对方的接触时刻。本作给弹反单独的防守动作。刀拳在手时点右键或 **K**，迎向正面约 120 度内的攻击。180 毫秒内成功挡下一次，重卫会失衡。持刀还可拨开一发正面来弹。一次按键只管一次接触，冷却 625 毫秒。成功后可用反击，时间照常流逝。

翻滚的免伤期（I-frames）约 0.53 秒，比精准窗口长。安全躲过也可能没有奖励。精准闪避先短停约 24 毫秒，翻滚结束后还保留约 1.5 秒反击机会。下一次有效命中享受 1.75 倍伤害，打空不会消耗，头部命中也只乘一次。实现见 [移动](../src/client/on-foot.js)、交战（`plugins/combat/simulation.js`） 和 逐步测试（`plugins/combat/test/duel.logic.test.mjs`）。

## 格斗 · 用脚、髋和对手的反应表现重量

[Capcom 的招式拆分](https://game.capcom.com/cfn/sfv/column/131432?lang=en) 解释何时可能命中。[Jason de Heras 的第三人称动作分析](https://www.jasondeheras.com/gamedesign/2021/4/23/how-do-3rd-person-melee-combat-games-communicate-game-and-hit-feel) 则讨论怎样让玩家看清意图和结果。两者可以用同一条时间轴检查。

| 术语 | 本作怎样做 | 复查重点 |
|---|---|---|
| 关键姿势 Key Pose、预备 Anticipation、余势 Follow-through | 用曲线安排蓄力、转髋、送肩、伸肘、回收。前踢先提膝，后展开小腿，再屈膝收回。 | 暂停在蓄力、接触、收势，看剪影能否认出招式。各关节同时到顶会显得僵。 |
| 前摇 Startup、有效期 Active、后摇 Recovery | 普通拳一招 245 毫秒，普通刀 318 毫秒，第三击 480 毫秒。普通招到动作约 35% 才可能生效，第三击约 39%，约 66% 后结束判定。后摇末 120 毫秒能预存一招。 | 有效期只允许检测。真正碰到目标才扣血。提前按键不等于取消后摇。 |
| 攻击区 Hitbox、受击区 Hurtbox、扫掠检测 Sweep | 从角色姿势读取拳、靴或刀刃，在相邻位置间补采样。刀沿髋部周围的弧线扫过，另查朝向、遮挡和同招重复命中。 | 用背后的墙和略高的无人机试打。武器从画面上重叠，不保证三维空间中相交。 |
| 出招辅助 Strike Assist、[逆向运动学 IK](https://dev.epicgames.com/documentation/en-us/unreal-engine/animation-blueprint-two-bone-ik-in-unreal-engine) | 地面攻击按缺少的距离补一小步。先定脚落在哪里，再根据髋和脚的位置求腿部弯曲。 | 已经贴身时不应继续前滑。斜坡、台阶与墙角仍值得逐帧检查。 |
| 冲击帧 Impact Frame、[命中定格 Hitstop](https://blog.playstation.com/2022/10/04/game-developers-explain-what-makes-god-of-war-2018s-combat-tick/) | 冲击帧用姿势和局部亮点突出接触，定格决定它停留多久。普通拳约 30 毫秒，刀约 37 毫秒，终结或暴击约 64 毫秒。 | 命中时对手已出现受击姿势。定格期间收集按键，恢复时处理。空挥不会获得这段停顿。 |
| 受击反应 Hit Reaction、硬直 Hitstun、击退 Knockback | 根据受击方向、左右和高度驱动头肩，膝部稍后吸收冲击。带冲量的命中可打断普通敌人的蓄招、暂缓移动并推开对手。舰长另有规则。 | 分开观察身体怎么动、何时能行动、位置移动多远。命中定格结束时，硬直可能还在继续。 |

对应 姿势曲线（`plugins/combat/rig/striking.js`）、贴近与扫掠（`plugins/combat/duel.js`）、重卫行动（`plugins/combat/guards.js`）。动作采用程序关节和简化受击体。近距离穿插、坡地脚底接触仍需看实际镜头。

## 射击 · 分开看瞄点、枪身、弹着与声音

[The Astronauts 的枪感分层演示](https://www.theastronauts.com/2019/03/making-gun-come-to-life/) 将持枪动作、镜头后坐、枪口和落点拆开。[《现代战争》音频团队访谈](https://www.asoundeffect.com/call-of-duty-modern-warfare-sound/) 进一步区分瞬态、机械声、尾音与低频。

| 术语 | 本作怎样做 | 自己试 |
|---|---|---|
| 肩射与开镜 ADS、散布 Spread | 按住 **K** 或右键收窄视野，冲锋枪采用过肩镜头，狙击使用镜内视野。散布改变每发方向，瞄准时减小，喷射时增大。 | 同一距离先腰射再瞄准。看弹着分布，同时留意镜头放大带来的视觉差异。 |
| 枪身回弹 Weapon Kick、后坐 Recoil、回正 Recovery | 本发使用开火前的视线。枪和手臂随后回退，瞄点上抬并带有连射横摆，横向比纵向更快回正。 | 用 **J** 点射再连射。对比枪身、准星与远处箱角的运动，尤其看最后一发松手以后。 |
| 瞬时射线 Hitscan、飞行弹体 Projectile、曳光 Tracer | 玩家开枪时用射线先找瞄点，再检查肩到枪口、枪口到落点两段有没有遮挡。敌方枪弹按时间飞行并沿路查碰撞。亮线只负责显示路径。 | 让长枪靠近矮墙，镜内看见目标时枪口可能仍受阻。狙击没有独立的飞行时间或重力下坠。 |
| 材质反馈 Surface Response、命中确认 Hit Confirm | 金属出火星，木箱有碎屑，石面扬尘，水面溅起水花。带材质标记的部分静态表面保留短时弹痕。命中敌人另有受击动作和准星反馈。 | 向货箱、木箱和海面各打一发。关掉声音看材质，再只听声音判断命中了什么。 |
| 瞬态 Transient、机械声 Mechanism、尾音 Tail | 开火音头、低频冲击、枪机、弹壳落地分别触发。换弹时按动作进度播放卸匣、入匣、拉机声。敌人确实扣血才会在枪声稍后播放独立确认音。 | 按 **R** 装填，中途切武器。尚未发生的入匣与拉机声应一并取消。当前依靠合成与采样混音、延迟和滤波，缺少逐个房间测得的混响。 |

对应 射线与命中（`plugins/combat/simulation.js`）、[手部和枪机](../src/models/actors/actors.js)、枪焰与弹壳（`plugins/combat/effects.js`）、[材质识别](../src/engine/space.js)、[声音](../cities/singapore/runtime/audio.js)。

## 空战 · 让速度、距离和风险看得见

选 **自由飞行**，按 **X** 开启巡防，再按 **W** 起飞。用 **A / D** 转向，用 **C** 切换外景和座舱。先跟着一个目标做完整转弯，再试一次从侧面掠过。两次动作应当有不同的景物相对运动与声音方向。

| 术语 | 本作怎样做 | 边界与复看重点 |
|---|---|---|
| 目标获取 Acquisition、跟随 Tracking、锁定 Lock-on | 先检查距离、方向和遮挡。稳定选中空中目标约 0.47 秒才锁满。按住 **K** 或右键申请发射，在条件合适时辅助转向，手动转向优先。 | 持续看见目标、锁环填满、导弹可发射是三个状态。留意目标切换、长机护盾、冷却与余弹。 |
| 提前量 Lead、预测落点 PIP | 提前量用来补偿弹体飞行期间目标的位移。追击玩家的无人机会预判移动方向。玩家机炮按敌机相邻帧速度估计未来交会点，逐段检查弹道与目标相交。出膛后不会随目标拐弯。 | [RSI 的预测落点设计](https://robertsspaceindustries.com/en/comm-link/transmission/14258-Arena-Commander-092-Released) 解释了瞄点和提前量。本作追着白色小菱形转向，亮起青色点再开炮。急转可避开已经飞出的弹。 |
| 离架、点火、制导 Guidance | 玩家导弹从实际挂架生成，随后逐步点火加速并转向目标。每架携带 4 枚，每 4.4 秒补一枚。按 **J** 发射机炮，持续射击会过热。 | 慢放看离架时尾焰有没有提前穿出机翼。停火后看机炮热量恢复，听冷却提示。 |
| 干扰 Countermeasures、热焰弹 Flares | 倒计时内按 **Q**，或在危险时刻保持加力急转。面对长机，成功反制能破盾。干扰冷却 4.3 秒。热焰弹分四对、间隔 75 毫秒飞散。来袭弹会飞向诱饵，途中的障碍物也能截断弹道。 | 闪光和烟带表达施放，破盾提示才确认结果。干扰按游戏规则结算，没有红外传感器仿真。 |
| 光流 Optical Flow、运动视差 Parallax、追尾镜头 Chase Camera | 近处甲板快速滑过、远山缓慢移动。外景随速度改变视野，开着镜头震动时，转弯还会带少量相机滞后。 | [《皇牌空战 7》官方介绍](https://www.bandainamcoent.com/games/ace-combat-7) 提到云层和地景对速度感的贡献。本作可比较低空沿岸与高空飞行，转向和高度有辅助限制。 |
| 翼尖涡 Wingtip Vortex、掠过声 Flyby | 倾转和加力影响短尾迹强度，旧轨迹留在世界坐标中。掠过声按相对运动改变左右声像与响度，座舱削弱外部高频，风噪随机动变化。 | [NASA 的翼尖涡实拍](https://www1.grc.nasa.gov/beginners-guide-to-aeronautics/downwash-effects-on-lift/) 能看见特定湿度下的涡线。[飞行模拟音效访谈](https://www.asoundeffect.com/flight-simulator-2020-sound/) 解释风声如何传递飞行状态。本作用视觉曲线和音高扫动近似，未计算实时湿度场或物理多普勒频移。 |

对应 飞行与镜头（`plugins/flight/index.js`）、锁定和武器（`plugins/flight/squadron.js`）、来袭和反制（`plugins/flight/intercept.js`）、机炮与提前量（`plugins/flight/air-gun.js`）、轨迹和诱饵弹（`plugins/flight/airfx.js`）、仪表与准星（`plugins/flight/hud.js`）。

文中秒数来自当前版本的游戏参数，定格和输入窗口会按模拟步长取整。若要复核，运行 `node plugins/combat/test/duel.logic.test.mjs`、`node plugins/combat/test/combat.logic.test.mjs` 和 `npm run test:plugin -- flight` 检查规则。真实地图上的飞行模拟可运行 `node plugins/flight/survey-check.mjs singapore hong-kong`。地面战术的正式版操作流程见 地面战术验证（`plugins/combat/verification.md`）。
