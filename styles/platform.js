(() => {
  'use strict';

  const styles = [
    {
      id: 'ios', group: 'platform', name: 'iOS', nameZh: '苹果 iOS',
      summaryZh: '用大标题和内嵌分组建立阅读层级，把全局导航留在靠近拇指的底边。',
      traits: [
        ['结构', '大标题交代当前页面；底部标签栏切换顶级目的地，组内列表承载当前任务。'],
        ['材质', '以 iOS 26 为参照：导航层采用漂浮玻璃，正文保持实色；网页模糊只近似 Liquid Glass，不模拟折射。'],
        ['控件', '优先用系统字阶、语义颜色和自动适配字重；设计触区时以 44 × 44 pt 为目标，不照搬缩微图的尺寸。'],
        ['动效', '用有阻尼的弹簧衔接状态，不用弹跳强调每个操作；减少动态效果时保留最终状态与文字。']
      ],
      source: { label: 'Apple HIG · Designing for iOS', url: 'https://developer.apple.com/design/human-interface-guidelines/designing-for-ios' },
      patterns: {
        navigation: {
          variant: 'tabbar', name: 'Tab Bar', nameZh: '底部标签栏',
          techniqueZh: '把图标和短标签放入底边的独立容器，用蓝色与选中底衬共同标识当前项。实际布局在安全区上方留出底边间距；iOS 26 的浮层外观与早期贴底样式不同。',
          tags: ['Apple iOS', 'Liquid Glass', 'UITabBar', 'TabView', '标签栏', '安全区']
        },
        controls: {
          variant: 'switch', name: 'Toggle Switch', nameZh: '切换开关',
          techniqueZh: '把稳定的设置名称放在左边，开关放在行尾；切换即生效。遮住颜色时仍可通过滑块位置识别状态，辅助技术读出开／关。',
          tags: ['UISwitch', 'SwiftUI Toggle', '即时生效']
        },
        surface: {
          variant: 'list', name: 'Inset Grouped List', nameZh: '内嵌分组列表',
          techniqueZh: '用容器外边距和圆角划出一组，行间分隔线从正文处开始。示例用勾标记选择；实际列表只有会打开下一层的行才用跳转箭头。',
          tags: ['insetGrouped', 'UITableView', '设置列表']
        },
        feedback: {
          variant: 'sheet', name: 'Action Sheet', nameZh: '操作表单',
          techniqueZh: '从当前页面底边提供与项目相关的操作，保留明确的取消项；关闭后把焦点交还触发按钮。真正破坏性的动作要单独标明，较宽设备可改用锚定浮层。',
          tags: ['confirmationDialog', '操作菜单', '底部浮层']
        },
        motion: {
          variant: 'spring', name: 'Spring Expansion', nameZh: '弹簧展开',
          techniqueZh: '围绕原位置展开并轻微过冲，再回到稳定尺寸；示例用 CSS 缓动近似阻尼，不是原生物理弹簧。切换开启与关闭都应有可读的状态。',
          tags: ['spring', 'damping', '阻尼', '弹性']
        }
      }
    },
    {
      id: 'material-3', group: 'platform', name: 'Android / Material 3', nameZh: '安卓 · Material 3',
      summaryZh: '用色调表面、粗细分明的形状和自适应导航，为不同窗口尺寸维持一致的操作层级。',
      traits: [
        ['结构', '按窗口宽度切换导航形态：紧凑时用底部导航，中等宽度可用导航轨，更宽时可增加常驻栏和列表详情。'],
        ['材质', '基于 Material 3 的基础色彩角色，不特指 Expressive 的造型。色调容器能划分层级，不必每层都加投影。'],
        ['控件', '成对使用容器色与 on-container 文字色；用选中指示、描边或状态层区分按下、焦点和选中。'],
        ['动效', '进入时快速起步后减速落位，帮助看清新内容的位置；不可用动态色时提供经对比度验证的备用色板。']
      ],
      source: { label: 'Google · Material Design 3', url: 'https://m3.material.io/' },
      patterns: {
        navigation: {
          variant: 'rail', name: 'Navigation Rail', nameZh: '导航轨',
          techniqueZh: '把中等宽度布局的导航从内容区移到左边；选中胶囊包裹图标，短标签独立放在下方。缩微图演示的是中宽布局，实际手机窄窗应考虑底部导航。',
          tags: ['Material You', 'M3', 'Android', 'Compose', '自适应导航']
        },
        controls: {
          variant: 'checkbox', name: 'Checkbox', nameZh: '复选框',
          techniqueZh: '未选用清晰方形描边，选中填色并显示勾号；焦点环与勾选状态分开。复选框适合选择项，立即启停的独立设置通常用开关。',
          tags: ['勾选框', 'selection control', '状态层']
        },
        surface: {
          variant: 'cards', name: 'Filled Cards', nameZh: '填充卡片',
          techniqueZh: '用浅色容器与外层背景区分各项目，统一边角和内边距。选中项额外显示勾号，用色调差构成层级而不是把所有卡片都抬高。',
          tags: ['surface container', 'tonal surface', '色调表面']
        },
        feedback: {
          variant: 'snackbar', name: 'Snackbar', nameZh: '带撤销的底部提示',
          techniqueZh: '在内容底边以反色表面确认保存，可直接撤销，不阻塞原任务。真实应用可按无障碍需求设展示时间；本例保留提示供反复试验。',
          tags: ['snackbar', 'undo', '逆向表面', '撤销']
        },
        motion: {
          variant: 'slide', name: 'Emphasized Decelerate', nameZh: '强调式减速',
          techniqueZh: '示例用 cubic-bezier(0.05, 0.7, 0.1, 1) 让位移快速展开，再慢慢停稳；这是进入方向的曲线，真实退出可用更短的加速段。',
          tags: ['emphasized easing', 'translation', '缓动曲线']
        }
      }
    },
    {
      id: 'macos', group: 'platform', name: 'macOS', nameZh: '苹果 macOS',
      summaryZh: '窗口工具栏负责当前命令，侧栏负责定位；主视图给精细的指针操作和多任务留空间。',
      traits: [
        ['结构', '把窗口、工具栏、导航侧栏和工作区分开；侧栏选中项说明用户正在编辑或查看哪里。'],
        ['材质', '侧栏可使用系统材质，文档本身保持清晰；缩微窗左上的三色圆点只是窗口标记，不是按钮。'],
        ['控件', '鼠标点击、Tab 焦点和系统快捷键应有对等路径；密度可以比手机高，但不能省去焦点。'],
        ['动效', '面板内容可以短暂淡入，而窗口框架与工具位置保持不动。']
      ],
      source: { label: 'Apple HIG · Designing for macOS', url: 'https://developer.apple.com/design/human-interface-guidelines/designing-for-macos' },
      patterns: {
        navigation: {
          variant: 'rail', name: 'Sidebar Navigation', nameZh: '窗口侧栏',
          techniqueZh: '用左侧图标加名称区分目的地，选中项整行着色，右侧标题随内容变化。正式应用可用 NavigationSplitView；这里演示两栏和键盘切换。',
          tags: ['NavigationSplitView', 'Finder', 'sidebar', '分栏']
        },
        controls: {
          variant: 'checkbox', name: 'Checkbox', nameZh: '复选框',
          techniqueZh: '用方框和勾显示二态，将说明紧邻复选框。原生可为父级批量选择提供混合状态；本例只演示关闭、选中和键盘焦点。',
          tags: ['AppKit', 'mixed state', '多选']
        },
        surface: {
          variant: 'list', name: 'Compact List', nameZh: '紧凑列表',
          techniqueZh: '固定列的文字起点，让行密度适合指针扫描；选中的是整行，而不只是图标。把焦点轮廓留在行边，避免和选中的底色混同。',
          tags: ['NSTableView', '列表行', '桌面密度']
        },
        feedback: {
          variant: 'alert', name: 'Modal Alert', nameZh: '模态警告',
          techniqueZh: '仅在继续前必须决定时中断任务。写清会发生什么，用动词说明确认结果，并给出明确的取消路径；网页示例不等同于原生文档附着表单。',
          tags: ['NSAlert', '确认对话框', '取消']
        },
        motion: {
          variant: 'fade', name: 'Content Fade', nameZh: '内容淡变',
          techniqueZh: '固定边框和工具栏，只改变内容透明度；弱化的状态仍用旁边的文案说明，避免靠透明度独立传达选择。',
          tags: ['opacity', '淡入淡出', '状态变化']
        }
      }
    },
    {
      id: 'fluent-2', group: 'platform', name: 'Fluent 2 / Windows', nameZh: 'Windows · Fluent 2',
      summaryZh: '用稳定的桌面导航框架和独立内容面组织工作，把强调色留给真正的下一步。',
      traits: [
        ['结构', '以 WinUI 为参照：框架容纳导航，工作面聚合与当前任务相关的内容和操作。'],
        ['材质', 'Mica 是结合壁纸着色的不透明窗口底材，Acrylic 才适合部分短暂浮层；示例只借用色调层级。'],
        ['控件', '用低强调控件容纳常规操作，主动作使用实色；悬停、按压和键盘焦点互相可辨。'],
        ['动效', '窗格切换保持外框稳定，让运动指出新内容的进入方向。']
      ],
      source: { label: 'Microsoft · Fluent 2 Design System', url: 'https://fluent2.microsoft.design/' },
      patterns: {
        navigation: {
          variant: 'rail', name: 'NavigationView', nameZh: '导航窗格',
          techniqueZh: '让选中项拥有柔和底色和一条起始侧指示线。窄窗口可将 WinUI 的窗格折叠至图标或覆盖模式；缩微图保留文字以供比较。',
          tags: ['WinUI', 'Windows 11', '左侧指示器', 'sidebar']
        },
        controls: {
          variant: 'button', name: 'Accent Button', nameZh: '强调按钮',
          techniqueZh: '一个局部任务组仅突出一个主要动作，文字用动词。此处复用按钮切换样例演示加入状态，普通命令按钮本身不需要持久选中。',
          tags: ['AccentButtonStyle', 'primary action', '主按钮']
        },
        surface: {
          variant: 'panel', name: 'Content Panel', nameZh: '任务内容面',
          techniqueZh: '让轻着色的框架退后，实色面容纳项目。行间对齐比逐项加框更重要，选中和焦点分别绘制；窗格不依赖实时背景模糊。',
          tags: ['Mica', 'WinUI', '窗格']
        },
        feedback: {
          variant: 'banner', name: 'InfoBar', nameZh: '内嵌信息栏',
          techniqueZh: '将非阻断信息领到相关内容区，用图标加一句结果说明；错误比普通确认更需要持续呈现，允许关闭的内容留出明确关闭按钮。',
          tags: ['InfoBar', 'severity', '消息横条']
        },
        motion: {
          variant: 'slide', name: 'Pane Entrance', nameZh: '窗格滑入',
          techniqueZh: '以短距离位移把注意力引向一个新内容位置；尽量不同时移动外框。示例曲线快速进入、慢速落定，并非 WinUI 的固定时长。',
          tags: ['translation', 'pane', '入场']
        }
      }
    },
    {
      id: 'harmonyos', group: 'platform', name: 'HarmonyOS', nameZh: '华为鸿蒙',
      summaryZh: '用可重排的卡片组织信息，在手机、折叠屏与平板之间保持相同的信息优先级。',
      traits: [
        ['结构', '以 HarmonyOS 5 的 ArkUI 为参照：先定紧凑布局，再按宽度增加列或开启分栏，不同比例地放大手机界面。'],
        ['材质', '小组块使用稳定的浅底和圆角，数据在组内对齐；主强调色用于重点，不替代文字。'],
        ['控件', '进度、亮度等连续值配合滑杆和可读数值；相近控件共享对齐与手势反馈。'],
        ['动效', '尺寸变化用于说明同一对象的状态变化；其他信息保持静止，减少跨设备的视觉干扰。']
      ],
      source: { label: '华为开发者 · HarmonyOS 设计指南', url: 'https://developer.huawei.com/consumer/cn/design/' },
      patterns: {
        navigation: {
          variant: 'tabbar', name: 'Bottom Tabs', nameZh: '贴底标签栏',
          techniqueZh: '紧凑布局用连续的底部栏承载同级目的地；对齐图标与文字，用明确的当前项样式。ArkUI 中可用 Tabs，宽屏时可根据内容结构改为分栏导航。',
          tags: ['鸿蒙 NEXT', 'ArkUI Tabs', '折叠屏']
        },
        controls: {
          variant: 'slider', name: 'Slider', nameZh: '数值滑杆',
          techniqueZh: '滑块位置、已填轨道和旁边的百分比表达同一值。为触摸提供足够拖动范围，也让键盘方向键逐步调整；本例调完成度，不改设备设置。',
          tags: ['ArkUI Slider', '连续值', '范围控件']
        },
        surface: {
          variant: 'grid', name: 'Responsive Card Grid', nameZh: '响应式卡片网格',
          techniqueZh: '让卡片最小宽度由文字与控件需要的空间决定，不够宽就减少列数。这里是应用内布局，不是由系统分发的鸿蒙服务卡片。',
          tags: ['ArkUI Grid', '媒体查询', '断点', '自适应布局']
        },
        feedback: {
          variant: 'sheet', name: 'Bottom Sheet', nameZh: '半模态面板',
          techniqueZh: '把临时任务放入底边面板，仍可看到原页面的轮廓，并提供取消。ArkUI 的 bindSheet 可配置多种高度，本例仅演示固定高度的开合路径。',
          tags: ['ArkUI bindSheet', '半模态转场', '可关闭']
        },
        motion: {
          variant: 'scale', name: 'Scale Emphasis', nameZh: '缩放强调',
          techniqueZh: '切换时围绕中心改变同一个形状的尺寸，不重排周围内容；保持文字状态与尺寸对应。幅度和时长是网页示例值。',
          tags: ['scale', '变换原点', '状态动效']
        }
      }
    },
    {
      id: 'one-ui', group: 'platform', name: 'One UI', nameZh: '三星 One UI',
      summaryZh: '上半区优先浏览，下半区安放常用操作，让大屏手机仍适合单手使用。',
      traits: [
        ['结构', '以单手可达性划分浏览区与交互区；示意中标题与导航之间留白，常用开关落在下方。'],
        ['材质', '外部背景与大圆角的分组面区分层次；暗色示例用明度差分组，而不靠阴影堆叠。'],
        ['控件', '左侧文字、右侧开关；字级变大时，保持触区完整，让附加信息换行。'],
        ['动效', '实际页面滚动时可压缩扩展标题；只保留与内容位置有关的动效，不固定让标题占据半屏。']
      ],
      source: { label: 'Samsung Developer · One UI', url: 'https://developer.samsung.com/one-ui' },
      patterns: {
        navigation: {
          variant: 'underline', name: 'Tabs', nameZh: '下划线标签',
          techniqueZh: '同级内容可用等宽的短文字标签，选中项用底线与较强文字对比说明。标签放在浏览标题下方，不用来代替整页的主操作。',
          tags: ['Samsung Galaxy', 'OneUI', '单手可达', '可触达区']
        },
        controls: {
          variant: 'switch', name: 'Setting Switch', nameZh: '设置开关',
          techniqueZh: '把常用开关集中到低处的设置行。右侧滑块位置和轨道对比显示开／关，左侧名称保持稳定，状态变化另有文字读回。',
          tags: ['toggle', 'one-handed', '触达区']
        },
        surface: {
          variant: 'list', name: 'Rounded Settings Group', nameZh: '圆角设置组',
          techniqueZh: '共享底色和外圆角形成有边界的组；只在相邻行需要对齐时使用低对比细分隔。重要信息在行首，选中结果用勾号补充。',
          tags: ['Settings', '分组表面', '大圆角']
        },
        feedback: {
          variant: 'sheet', name: 'Bottom Sheet', nameZh: '底部操作面板',
          techniqueZh: '把下一步和取消集中在底边，不覆盖整个浏览区域；对较长内容使用能滚动的面板，并提供手势之外的关闭方式。',
          tags: ['bottom sheet', '单手操作', '操作面板']
        },
        motion: {
          variant: 'slide', name: 'Panel Slide', nameZh: '面板位移',
          techniqueZh: '用一段短位移指出层次变化，移动的是新面板而非所有背景内容。样例只演示位移节奏，不模拟滚动压缩标题。',
          tags: ['transition', '位移过渡', '降低动态效果']
        }
      }
    },
    {
      id: 'gnome', group: 'platform', name: 'GNOME / Libadwaita', nameZh: 'GNOME 桌面',
      summaryZh: '标题栏同时收纳窗口与任务工具，内容区用轻量的分组和单一主操作保持专注。',
      traits: [
        ['结构', 'Header Bar 融合窗口标题和小量工具；同级视图共用标题栏和窗口框架。'],
        ['材质', '用平涂灰阶和干净的圆角分组减少装饰；多数内容组不需要投影。'],
        ['控件', '高强调样式留给推荐动作；从高密度桌面到窄窗口时，标签和行内容能自适应重排。'],
        ['动效', '保留标题栏作为锚点，内容切换短促，轻量状态提示不弹出模态窗口。']
      ],
      source: { label: 'GNOME · Human Interface Guidelines', url: 'https://developer.gnome.org/hig/' },
      patterns: {
        navigation: {
          variant: 'segmented', name: 'View Switcher', nameZh: '视图切换器',
          techniqueZh: '在标题区附近展示少量同级视图，用图标和短名称贴合已选底衬；窄窗口可把切换器移到底边，而不移除目的地。',
          tags: ['AdwViewSwitcher', 'Libadwaita', 'Header Bar', 'GTK']
        },
        controls: {
          variant: 'button', name: 'Suggested Action', nameZh: '推荐操作',
          techniqueZh: '为当前一组中最该被发现的操作使用高强调样式（GTK 的 suggested-action）。示例以加入状态演示反馈；真实应用不宜同时强调多个同组按钮。',
          tags: ['suggested-action', 'GtkButton', '主操作']
        },
        surface: {
          variant: 'list', name: 'Preferences Group', nameZh: '偏好设置组',
          techniqueZh: '让一组同主题设置共享表面，标题从左对齐，附加信息可以换行。真实设置行可在右端附开关或进入下一级；本例用勾演示选择。',
          tags: ['AdwPreferencesGroup', 'AdwActionRow', '设置组']
        },
        feedback: {
          variant: 'snackbar', name: 'Toast (AdwToast)', nameZh: '轻量通知',
          techniqueZh: '深色的小提示出现在窗口下缘，使用简单文字和可选动作。本例提供撤销且不自动消失，原生 Toast 可指定超时。',
          tags: ['AdwToastOverlay', 'toast', '撤销']
        },
        motion: {
          variant: 'fade', name: 'Content Fade', nameZh: '内容淡变',
          techniqueZh: '在固定容器内改变不透明度，削弱不需要强调的内容；有持久意义的状态同时由旁边的文字说明。',
          tags: ['opacity', '透明度', '切换']
        }
      }
    },
    {
      id: 'kde', group: 'platform', name: 'KDE Plasma / Breeze', nameZh: 'KDE Plasma · 微风',
      summaryZh: '以高信息密度的桌面窗格配合清晰的控件边界，保留键盘与鼠标的精确操作路径。',
      traits: [
        ['结构', '以 Breeze 视觉和 KDE 应用指南为参照：导航、工具与工作区各司其职；较窄时可用 Kirigami 页栈。'],
        ['材质', '用轻微的分隔线和小圆角定义窗格；线框用于有意义的分区，不在每层添加卡片外框。'],
        ['控件', '在密集界面里保持行对齐、可预测的 Tab 顺序与明显的焦点，不能只靠悬停显示功能。'],
        ['动效', '页栈过渡显示前后关系，不让用户丢失返回路径。']
      ],
      source: { label: 'KDE · Human Interface Guidelines', url: 'https://develop.kde.org/hig/' },
      patterns: {
        navigation: {
          variant: 'rail', name: 'Sidebar Navigation', nameZh: '设置分类栏',
          techniqueZh: '分类紧密排成一列，保持图标大小、文字起点与行高一致。用整行选中底色区别当前分类，内容在独立窗格更新。',
          tags: ['Breeze', 'Kirigami', 'Plasma', '系统设置']
        },
        controls: {
          variant: 'checkbox', name: 'Checkbox', nameZh: '复选框',
          techniqueZh: '未选用可辨边框，选中用实色与对勾。紧凑线框不意味着点击区也要缩小；焦点环应超出方框，避免和勾选描边混淆。',
          tags: ['Qt', 'Breeze', '焦点环']
        },
        surface: {
          variant: 'panel', name: 'Settings Panel', nameZh: '设置工作面',
          techniqueZh: '用一个连续工作面承接若干设置，不把每行拆成大卡片。把相关选项压在同一对齐网格，留白和细边界只用来分开组。',
          tags: ['settings page', 'dense layout', '窗格', '密度']
        },
        feedback: {
          variant: 'inline', name: 'Inline Message', nameZh: '内联消息',
          techniqueZh: '把成功、警告或错误放在责任控件附近，读者不必到窗口远端找原因。类别同时用图标与文字表达；本例是可关闭的成功消息。',
          tags: ['Kirigami.InlineMessage', '就地反馈', '严重程度']
        },
        motion: {
          variant: 'slide', name: 'Page-Stack Transition', nameZh: '页栈过渡',
          techniqueZh: '用水平位移指出页栈前后方向；在可并排展示页面时不必每次滑屏。这里仅示范位移，不模拟 Kirigami 的多页导航栈。',
          tags: ['Kirigami.PageRow', 'push/pop', '横向位移']
        }
      }
    },
    {
      id: 'watchos', group: 'platform', name: 'watchOS', nameZh: '苹果 watchOS',
      summaryZh: '让单一关键信息在抬腕时就能读到，触摸控件以清楚、宽大的形状减少误操作。',
      traits: [
        ['结构', '优先单列：先读数值与状态，再决定是否点开；不把手机的持续导航原样缩到手表上。'],
        ['材质', '深色背景和高对比大字适合快速扫视；亮色聚焦主指标，而非遍布边框。'],
        ['控件', '用靠近整行宽度的按钮给指尖留空间；原生还需考虑 Digital Crown，网页仅用普通输入模拟。'],
        ['动效', '分页应落在明确的位置；减少动效时直接到位，不能用物体移动代替页码或文字状态。']
      ],
      source: { label: 'Apple HIG · Designing for watchOS', url: 'https://developer.apple.com/design/human-interface-guidelines/designing-for-watchos' },
      patterns: {
        navigation: {
          variant: 'pill', name: 'Page Selection', nameZh: '分屏页选择',
          techniqueZh: '将少量任务分到独立页面，随选择更新内容。原生分页可用触摸或 Digital Crown，样例用带文字的胶囊，让网页键盘操作和状态可读。',
          tags: ['Apple Watch', 'Digital Crown', '垂直分页']
        },
        controls: {
          variant: 'button', name: 'Full-Width Button', nameZh: '满宽按钮',
          techniqueZh: '短标签居中，按钮尽量占满内容宽度，不把两个细小动作硬挤同一行。用文字读回动作是否生效，网页不模拟触觉。',
          tags: ['SwiftUI Button', '可穿戴', '宽触区']
        },
        surface: {
          variant: 'cards', name: 'Glanceable Cards', nameZh: '一瞥卡片',
          techniqueZh: '用单列和明确的首要数值降低扫视成本，每张卡只讲一件事。原生智能叠放属于 WidgetKit；这里演示信息设计，不模拟系统小组件。',
          tags: ['glanceability', 'Apple Watch', '概览']
        },
        feedback: {
          variant: 'inline', name: 'Inline Status', nameZh: '就地状态提示',
          techniqueZh: '在紧邻操作处用短句和勾号确认结果，以免小屏上弹层遮住任务。原生可补充简短触觉，但不能把它作为传递状态的唯一渠道。',
          tags: ['haptics', 'Taptic', '一瞥反馈']
        },
        motion: {
          variant: 'snap', name: 'Page Snap', nameZh: '分页定位',
          techniqueZh: '把运动落在容易识别的离散位置，以区分上一个和当前状态。样例用开关按钮触发定位，不模拟拖拽速度或表冠输入。',
          tags: ['snap', 'detent', '分页吸附']
        }
      }
    },
    {
      id: 'visionos', group: 'platform', name: 'visionOS', nameZh: '苹果 visionOS',
      summaryZh: '让玻璃窗悬浮于周围环境，把标签栏置于窗外，让聚焦与确认成为两种清楚的状态。',
      traits: [
        ['结构', '应用内容处于可定位的窗体，顶级标签栏用窗边饰件承载，工具不遮住主区。'],
        ['材质', '原生玻璃与周围明暗相互作用；缩微图用半透明层和环境底色近似，关键文字有独立对比度。'],
        ['控件', '视线可聚焦对象，捏合才确认；网页只把指针和键盘映射到可辨焦点，并未实现眼动追踪。'],
        ['动效', '只在需要说明层级时做小幅空间抬升；避免让频繁的微操作造成大范围位置变化。']
      ],
      source: { label: 'Apple HIG · Designing for visionOS', url: 'https://developer.apple.com/design/human-interface-guidelines/designing-for-visionos' },
      patterns: {
        navigation: {
          variant: 'rail', name: 'Tab Bar Ornament', nameZh: '标签栏饰件',
          techniqueZh: '把竖向标签条放到窗体起始侧，让它与正文有间距。原生饰件可在聚焦时展开文字；本例始终显示短标签，不依赖视线或悬停才能读到目的地。',
          tags: ['Apple Vision Pro', 'ornament', '悬浮导航', '空间计算']
        },
        controls: {
          variant: 'button', name: 'Spatial Button', nameZh: '空间按钮',
          techniqueZh: '用明确形状、留空与焦点轮廓隔开相邻的目标，聚焦不意味着已执行。网页用普通确认按键与点击触发，原生仍需为间接交互设更大的目标。',
          tags: ['gaze', 'pinch', 'HoverEffect', '间接交互']
        },
        surface: {
          variant: 'panel', name: 'Glass Window', nameZh: '玻璃窗体',
          techniqueZh: '把半透明材质用于窗口底层，重复的行和正文不各自加玻璃。测试亮暗环境下的文字对比；无法模糊或要求降低透明度时提供实色底。',
          tags: ['glassBackgroundEffect', '玻璃材质', '空间窗口']
        },
        feedback: {
          variant: 'alert', name: 'Modal Alert', nameZh: '模态确认',
          techniqueZh: '在操作发生的窗体内明确给出结果与取消，遮罩只让当前窗体内容后退；普通反馈不必阻断。样例保留窗口关系，不模拟真实空间坐标。',
          tags: ['alert', '确认', '窗口层级']
        },
        motion: {
          variant: 'lift', name: 'Focus Lift', nameZh: '聚焦抬升',
          techniqueZh: '用轻微向上偏移与阴影模拟层级抬升，焦点依然有清晰轮廓。示例由按钮触发以便对比，不是原生注视 hover effect。',
          tags: ['lift hover effect', 'depth', '聚焦反馈']
        }
      }
    }
  ];

  (window.SIMPUI_STYLE_PACKS ??= []).push(...styles);
})();
