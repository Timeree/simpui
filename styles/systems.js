(window.SIMPUI_STYLE_PACKS ??= []).push(
  {
    id: 'carbon', group: 'system', name: 'IBM Carbon Design System', nameZh: 'IBM Carbon 设计系统',
    summaryZh: '面向复杂企业工具：以 2x Grid 和直角层级组织密集信息，用实线和状态词标示位置与结果。',
    traits: [
      ['结构', '全局 UI Shell 与页内导航分工；大块区域按 2x Grid 对齐，列表与表格按任务设定密度。'],
      ['层级', '采用中性色阶与递进的 layer 令牌，在不同灰度主题中保持层与层的关系。'],
      ['字阶', 'IBM Plex 的 Productive 字阶用在数据与控件上；长内容或展示页可另用 Expressive 字阶。'],
      ['动效', '区分 Productive 和 Expressive：高频操作优先短而克制，重要引导才增加表现力。']
    ],
    source: { label: 'IBM Carbon Design System', url: 'https://www.carbondesignsystem.com/' },
    patterns: {
      navigation: {
        variant: 'rail', name: 'Side Navigation', nameZh: '侧边导航',
        techniqueZh: '把同级入口放进左侧导航，选中项同时加左边线与层色，避免与悬停混淆。此例是页内标签；真正的跨页链接用 aria-current="page" 表示当前位置。',
        tags: ['UI Shell', 'Side Nav', 'IBM']
      },
      controls: {
        variant: 'switch', name: 'Toggle', nameZh: '即时切换开关',
        techniqueZh: '开关适合立刻生效的二元设置。固定可访问名称，只改 aria-checked 与旁边的状态文字；若修改要随表单提交，优先使用复选框。',
        tags: ['toggle switch', '即时生效']
      },
      surface: {
        variant: 'panel', name: 'Tile Panel', nameZh: '直角信息面板',
        techniqueZh: '让标题、图标、说明分别对齐到同一条栅格线。示例用方形边界与灰阶代替阴影；选中时另加勾标，不能只靠换底色。',
        tags: ['2x Grid', 'Tile', 'layer tokens']
      },
      feedback: {
        variant: 'inline', name: 'Inline Notification', nameZh: '行内通知',
        techniqueZh: '将消息放在触发区域附近，用色边、图标和一句话一起表达结果。普通保存确认使用 role="status"，当前流程需要解决的错误则保留到用户处理。',
        tags: ['notification', 'status', '行内反馈']
      },
      motion: {
        variant: 'slide', name: 'Productive Transition', nameZh: '生产性位移',
        techniqueZh: '示例用 150 ms 和 Productive 标准缓动，对照两个位置之间的过渡。真实控件只移动受影响的部分；关闭非必要动效时直接到终态。',
        tags: ['productive motion', 'Carbon motion', '位移']
      }
    }
  },
  {
    id: 'ant-design', group: 'system', name: 'Ant Design', nameZh: 'Ant Design · 蚂蚁设计',
    summaryZh: '为中后台流程组织复杂表单、筛选与数据：灰底白卡分区，蓝色强调操作，提供可控的信息密度。',
    traits: [
      ['结构', '复杂任务先分步骤与区域；局部视图由标签或分段控制切换，不混用页面级导航。'],
      ['形态', '采用浅灰画布、白色内容块和克制圆角；同一批表单项共享标签和控件基线。'],
      ['令牌', 'v5 引入 Seed → Map → Alias 的令牌层级；用算法派生主题，不逐个覆盖组件颜色。'],
      ['反馈', 'Alert 负责常驻提示，Message 用于短时操作反馈，Notification 面向相对独立的事件。']
    ],
    source: { label: 'Ant Design 设计规范', url: 'https://ant.design/docs/spec/introduce-cn/' },
    patterns: {
      navigation: {
        variant: 'segmented', name: 'Segmented', nameZh: '分段选择器',
        techniqueZh: '在同一区域内切换少量、等权且互斥的视图。轨道连续、选中块独立；标签使用同一字阶，左右方向键切换面板，不用它替代长页面导航。',
        tags: ['segment', 'segmented control', '分段控件']
      },
      controls: {
        variant: 'checkbox', name: 'Checkbox', nameZh: '复选框',
        techniqueZh: '用方形标记和勾号表现勾选，保留原生输入的空格键与焦点。接入批量选择时，对「只选中部分子项」另外设置 indeterminate；本例只演示单项勾选。',
        tags: ['indeterminate', '表单', '全选']
      },
      surface: {
        variant: 'cards', name: 'Card', nameZh: '内容卡片',
        techniqueZh: '卡片承载一个主题：标题在上，次要指标在下，间距与边距成组重复。可选卡片在选中状态加勾号；需要放入多个操作时，不把整个卡片做成一层嵌套按钮。',
        tags: ['card group', '数据面板', '栅格']
      },
      feedback: {
        variant: 'banner', name: 'Alert Banner', nameZh: '顶部提示横幅',
        techniqueZh: '在受影响的区域顶部呈现可关闭横幅，不遮挡其它控件。持续性信息留在布局中；只需确认一次操作时，可改用短时 Message。',
        tags: ['Alert', 'Message', 'Notification']
      },
      motion: {
        variant: 'fade', name: 'Content Fade', nameZh: '内容淡切',
        techniqueZh: '为同一区域保留尺寸，仅过渡子层的透明度（此例 180 ms）。在产品中复用 motionDurationFast / Mid / Slow 等时长令牌，不为每个控件单独调速。',
        tags: ['opacity', 'motion tokens', '淡入淡出']
      }
    }
  },
  {
    id: 'primer', group: 'system', name: 'GitHub Primer', nameZh: 'GitHub Primer 设计系统',
    summaryZh: '围绕仓库与协作工作流：横向标签切换上下文，分隔线组织文件与任务，绿色按钮只突出主操作。',
    traits: [
      ['结构', '仓库级横向导航与内容内的筛选分开；列表作为主要工作表面。'],
      ['字阶', '界面用系统无衬线，哈希、路径与代码才用等宽体；不让全部文案都像终端。'],
      ['状态', '中性色负责框架，绿色主要按钮与下划线导航各有独立的语义颜色。'],
      ['令牌', '根据 fgColor、bgColor、borderColor 等语义角色管理配色，切换主题时维持意图。']
    ],
    source: { label: 'GitHub Primer', url: 'https://primer.style/' },
    patterns: {
      navigation: {
        variant: 'underline', name: 'UnderlineNav', nameZh: '下划线导航',
        techniqueZh: '保留统一的底边基线，用短下划线与较重文字突出当前项。跨页时用链接并标记当前页，只有在切换本地内容面板时才使用本例的 tablist。',
        tags: ['repository navigation', 'GitHub Tabs', '仓库导航']
      },
      controls: {
        variant: 'button', name: 'Primary Button', nameZh: '主操作按钮',
        techniqueZh: '一个操作组优先只放一个绿色主按钮，辅助动作改用默认或静默样式。此例可切换加入状态；真实的一次性提交按钮不加 aria-pressed。',
        tags: ['button primary', '按钮层级', 'GitHub']
      },
      surface: {
        variant: 'list', name: 'List View', nameZh: '列表视图',
        techniqueZh: '将图标、标题和附属信息排成固定列，纵向只用细线分行。长文件名允许截断或折行，但完整名称须可访问；行选中不应挤动内容。',
        tags: ['ListView', 'boxed list', '文件列表']
      },
      feedback: {
        variant: 'banner', name: 'Banner', nameZh: '页面反馈横幅',
        techniqueZh: '把重要且不阻断操作的消息放在相关页面内容之前。用图标和文字说明状态与后续操作，关闭后不丢失用户刚保存的结果。',
        tags: ['Flash', 'banner', '保存确认']
      },
      motion: {
        variant: 'fade', name: 'State Crossfade', nameZh: '状态淡切',
        techniqueZh: '示例用短透明度变化提示局部状态更新，不推动相邻行，也不以动效替代成功或失败文案。键盘焦点仍留在触发控件。',
        tags: ['opacity', 'state transition', '状态过渡']
      }
    }
  },
  {
    id: 'polaris', group: 'system', name: 'Shopify Polaris', nameZh: 'Shopify Polaris 设计系统',
    summaryZh: '面向商家的日常经营：圆角区块承载订单、库存与表单，深色主操作突出，反馈用具体业务措辞。',
    traits: [
      ['结构', '按商家的任务组织页面：清楚地区分页面标题、主要动作和同级信息分区。'],
      ['层级', '浅灰画布上的白色内容区块用圆角和轻微高差分层；此例参考 Polaris 2 的胶囊按钮，主动作不借用成功绿。'],
      ['文案', '按钮使用明确的动作动词；保存、同步、发布等反馈说明什么对象发生了什么变化。'],
      ['接入', 'Shopify 后台 App Home 新开发可参考 Polaris Web Components；不要沿用旧 React 组件的属性签名。']
    ],
    source: { label: 'Shopify Polaris · App Home', url: 'https://shopify.dev/docs/api/app-home/latest/web-components' },
    patterns: {
      navigation: {
        variant: 'pill', name: 'Resource View Tabs', nameZh: '资源视图标签',
        techniqueZh: '把常用资源视图放在查询结果上方，选中项以有底色的短标签表示；切换视图不清除无关输入。这借鉴旧版资源列表；App Home 可用路由或自建可访问标签页。',
        tags: ['Index Filters', 'resource list', '订单筛选']
      },
      controls: {
        variant: 'button', name: 'Primary Action', nameZh: '主要操作按钮',
        techniqueZh: '先用层级明确这一分区最重要的动作，再用深色实底突出它。真正异步提交应保留按钮宽度、避免重复触发，并在完成后把结果报给用户。',
        tags: ['Shopify admin', 'primary action', '操作层级']
      },
      surface: {
        variant: 'cards', name: 'Section Cards', nameZh: '分区卡片',
        techniqueZh: '每块用一个标题统摄一组相关内容，靠统一内边距与卡片间隙建立节奏。移动端堆叠区块，不用增加边框或阴影表达每一层。',
        tags: ['Section', 'admin dashboard', '区块']
      },
      feedback: {
        variant: 'snackbar', name: 'Toast', nameZh: '操作确认浮条',
        techniqueZh: '适用于「更改已保存」之类无需阻断工作的确认。App Bridge 浮条由宿主显示在网页后台顶部、移动应用底部；业务错误仍需持久横幅或字段提示。',
        tags: ['App Bridge', 'Toast API', '撤销']
      },
      motion: {
        variant: 'slide', name: 'Inline Slide', nameZh: '局部滑移',
        techniqueZh: '对照状态块的短位移。经营后台里可以用这类效果引出辅助区块：只动反馈层，避免带动表单重排；关闭动效后仍要提供同样的文字确认。',
        tags: ['translate', 'feedback motion', '过渡']
      }
    }
  },
  {
    id: 'spectrum', group: 'system', name: 'Adobe Spectrum', nameZh: 'Adobe Spectrum 设计系统',
    summaryZh: '参考 Spectrum 2 的深色创作工作区：让工具栏退入灰阶，让数值与选中状态清楚可见。',
    traits: [
      ['结构', '作品区、工具栏与属性区分层；细粒度参数放在同一属性组。'],
      ['色阶', '深色主题也需要明确的表面和文字对比；强调色只用于操作、选中与焦点。'],
      ['控件', '数值输入优先可见标签、合理步长和可核对的当前值；紧凑不是缩小焦点区域。'],
      ['动效', '短过渡帮助理解浮层层级，不持续移动创作画布；保留减少动态版本。']
    ],
    source: { label: 'Adobe Spectrum', url: 'https://spectrum.adobe.com/' },
    patterns: {
      navigation: {
        variant: 'underline', name: 'Tabs', nameZh: '工具标签页',
        techniqueZh: '在同一工具区切换相关面板。用浅色短横线标记当前项，底边与周围属性表面共线；不要把悬停反馈和活动标记做成同一颜色。',
        tags: ['Spectrum Tabs', '属性面板', '工作区']
      },
      controls: {
        variant: 'slider', name: 'Slider', nameZh: '数值滑块',
        techniqueZh: '滑块一侧留出可读的当前数值，原生 range 保留方向键和最小／最大值。连续滑动可预览结果；对需要精确输入的参数另提供数值框。',
        tags: ['range input', 'number field', '属性调节']
      },
      surface: {
        variant: 'panel', name: 'Tool Panel', nameZh: '工具参数面板',
        techniqueZh: '深灰界面用相邻色阶区分工具与工作区，分组标题、图标和数值依次对齐。此例用可选行说明层级，不把每个参数都做成一张卡。',
        tags: ['workspace panel', 'dark theme', '工具面板']
      },
      feedback: {
        variant: 'alert', name: 'Alert Dialog', nameZh: '警示对话框',
        techniqueZh: '只在需要作出明确判断时阻断当前操作。标题直说后果，破坏性动作使用独立的负向样式，先聚焦安全动作；取消或确认后将焦点还给触发按钮。',
        tags: ['modal', 'destructive action', '危险操作']
      },
      motion: {
        variant: 'scale', name: 'Layer Scale', nameZh: '层级缩放',
        techniqueZh: '将缩放与透明度变化限制在样块内，不缩放旁边文本或重排页面。若把此手法用于浮层入场，幅度宜更小，并提供不缩放的减少动态版本。',
        tags: ['transform', 'scale', '层级过渡']
      }
    }
  },
  {
    id: 'atlassian', group: 'system', name: 'Atlassian Design System', nameZh: 'Atlassian 设计系统',
    summaryZh: '围绕团队协作：常驻侧栏承载范围与入口，工作项以行组织，蓝色选择状态与反馈层级各司其职。',
    traits: [
      ['结构', '将产品级导航、空间或项目入口、内容内操作分开，避免所有层级都塞进页签。'],
      ['令牌', '用全局语义令牌定义 selected、success、warning 等意图，不直接复用产品品牌蓝。'],
      ['内容', '工作项对齐名称与辅助信息；状态同时使用短文字与颜色，不要求读者记色码。'],
      ['反馈', 'Section Message 面向局部内容；Banner 与 Flag 面向不同范围，不互相替代。']
    ],
    source: { label: 'Atlassian Design System', url: 'https://atlassian.design/' },
    patterns: {
      navigation: {
        variant: 'rail', name: 'Side Navigation', nameZh: '项目侧边导航',
        techniqueZh: '用左栏组织空间或项目入口，用内容区承载工作项。浅蓝背景和实体标记突出选中项；实际路由链接仍应具备 href 与当前页状态。',
        tags: ['Atlassian Navigation', 'Jira', 'Confluence']
      },
      controls: {
        variant: 'switch', name: 'Toggle', nameZh: '设置切换',
        techniqueZh: '标签说明打开的是哪一项设置，而不是只写开或关。开关状态可立即反馈；权限不足时说明原因，不将不可用冒充为关闭。',
        tags: ['preferences', 'toggle', '偏好设置']
      },
      surface: {
        variant: 'list', name: 'Work Item List', nameZh: '工作项列表',
        techniqueZh: '统一排列条目标记、标题和附属信息，重复结构比每行一张卡更便于扫读。在真实任务表中给筛选条件、空结果和批量操作留固定入口。',
        tags: ['issue list', 'work items', '任务列表']
      },
      feedback: {
        variant: 'inline', name: 'Section Message', nameZh: '区段提示',
        techniqueZh: '把消息放在受影响的区段，不提升到整个应用的顶部。先写结果，再给必要的下一步；普通确认以状态区宣读，不抢走正在编辑的焦点。',
        tags: ['SectionMessage', 'Flag', '局部反馈']
      },
      motion: {
        variant: 'slide', name: 'Panel Transition', nameZh: '面板短位移',
        techniqueZh: '示例用水平位移提示相关区域之间的关系。用于真实侧面板时保持返回方向一致，不给无关内容同时加动画，也不延迟焦点与状态更新。',
        tags: ['side panel', 'translate', '位移']
      }
    }
  },
  {
    id: 'lightning', group: 'system', name: 'Salesforce Lightning', nameZh: 'Salesforce Lightning 设计系统',
    summaryZh: '以业务记录为中心：标题与主要动作领先，工作区标签保留上下文；此例参考 SLDS 2 的 Cosmos 视觉取向。',
    traits: [
      ['结构', '先显示记录名称、关键字段与主动作，再分区展示详情与相关记录。'],
      ['形态', 'Cosmos 风格将圆润控件与浅色内容表面组合；不沿用 SLDS 1 的视觉参数。'],
      ['令牌', '优先从 SLDS 2 全局 Styling Hooks 取得语义色与间距，不依赖组件内部选择器。'],
      ['反馈', '成功确认与需明确决定的操作分开；不可逆操作说明影响对象和范围。']
    ],
    source: { label: 'Salesforce Lightning Design System 2', url: 'https://www.lightningdesignsystem.com/' },
    patterns: {
      navigation: {
        variant: 'underline', name: 'Workspace Tabset', nameZh: '工作区标签页',
        techniqueZh: '让用户在记录的几个同级面板间跳转，同时保留共同的标题和上下文。每个标签关联自己的面板；真正的控制台多文档工作区还需处理关闭与焦点继承。',
        tags: ['lightning-tabset', 'workspace tabs', 'Salesforce Console']
      },
      controls: {
        variant: 'button', name: 'Brand Button', nameZh: '品牌主按钮',
        techniqueZh: '在操作组中用品牌实底强调最重要的动作，其余用中性外观。按钮文案指向具体行为，真正的不可逆操作不用品牌蓝代替负向语义。',
        tags: ['lightning-button', 'SLDS 2', 'Cosmos']
      },
      surface: {
        variant: 'panel', name: 'Record Panel', nameZh: '记录信息面板',
        techniqueZh: '让记录标志和主名称先对齐，再排状态与概要；详情分区共享边距。页面较窄时先保留核心字段，再把次要信息移到下方，不缩小正文。',
        tags: ['record page', 'highlights panel', 'CRM']
      },
      feedback: {
        variant: 'alert', name: 'Confirmation Dialog', nameZh: '确认对话框',
        techniqueZh: '陈述将受影响的记录，提供显式取消。LWC 的 lightning/confirm 适合二选一；本例有自定义的「确认移除」文案，实际可用 lightning/modal 实现。',
        tags: ['lightning/confirm', 'modal', '确认删除']
      },
      motion: {
        variant: 'fade', name: 'Record Panel Fade', nameZh: '记录面板淡切',
        techniqueZh: '保留记录页外框，不让视图重排；只改变准备好显示的详情层的透明度。载入仍需独立可读状态，不用淡入掩盖等待时间。',
        tags: ['opacity', 'record view', '内容替换']
      }
    }
  },
  {
    id: 'fiori', group: 'system', name: 'SAP Fiori', nameZh: 'SAP Fiori · Morning Horizon',
    summaryZh: '面向角色与业务对象的企业应用：参考 Morning Horizon 的浅色表面，用磁贴、对象详情和状态消息区分工作层级。',
    traits: [
      ['结构', '按角色组织启动台入口，进入应用后再区分列表报表和对象详情。'],
      ['层级', 'Horizon 将高反差蓝色动作、清晰字重与浅色画布结合；小磁贴用标题贯穿信息层级。'],
      ['控件', '强调按钮表达最该继续的业务动作；正向、负向和强调不等义。'],
      ['状态', 'Message Strip 提供局部上下文，字段校验贴近输入，多个消息需要统一回顾路径。']
    ],
    source: { label: 'SAP Fiori for Web · Horizon', url: 'https://sap.com/design-system/fiori-design-web' },
    patterns: {
      navigation: {
        variant: 'underline', name: 'Fiori Tab Bar', nameZh: '页内标签栏',
        techniqueZh: '用紧贴标签底部的短横线表示当前部分。真实应用可依信息密度选择纯文本或搭配图标；切换大块对象内容时保留同一个对象页标题。',
        tags: ['TabContainer', 'Icon Tab Bar', 'SAPUI5', '页内导航']
      },
      controls: {
        variant: 'button', name: 'Emphasized Button', nameZh: '强调按钮',
        techniqueZh: '在一个动作区域通常只强调一个主操作，辅助按钮用透明或中性外观。即使主按钮是蓝色，也不要把蓝色解读成成功状态。',
        tags: ['Emphasized', 'Fiori action', '按钮优先级']
      },
      surface: {
        variant: 'grid', name: 'Launchpad Tiles', nameZh: '启动台磁贴',
        techniqueZh: '用相同磁贴节奏排列同级业务入口，标题先于图标与计数。示例点选磁贴查看状态；真实启动台入口是导航链接，完整名称应保留给辅助技术。',
        tags: ['Fiori Launchpad', 'spaces and pages', '应用入口']
      },
      feedback: {
        variant: 'banner', name: 'Message Strip', nameZh: '消息条',
        techniqueZh: '把一条相关消息固定在对应区域的上方，同时给出图标与文字。信息、成功、警告和错误用各自语义；关键错误不要设置短时自动关闭。',
        tags: ['message strip', 'persistent feedback', '业务反馈']
      },
      motion: {
        variant: 'snap', name: 'Tile State Snap', nameZh: '磁贴状态快切',
        techniqueZh: '对照离散切换与连续动画的区别。确定的选中状态不依赖缓慢位移；取消非必要动态时保留同样的选中标记和状态文字。',
        tags: ['discrete state', 'snap', '快速状态反馈']
      }
    }
  },
  {
    id: 'govuk', group: 'system', name: 'GOV.UK Design System', nameZh: 'GOV.UK 英国政府设计系统',
    summaryZh: '面向公共服务办理：清晰字阶、可辨链接、绿色主操作与黄色焦点，让流程无需依赖装饰或动效。',
    traits: [
      ['结构', '先写用户要办的事，再给一步可理解的下一步；摘要优先使用键值行而非卡片墙。'],
      ['字阶', '黑色正文与高对比标题形成强层级，文字链接以蓝色与下划线区分。'],
      ['焦点', '用醒目黄底与黑色边线标明键盘焦点，焦点不等同于当前页或已选。'],
      ['反馈', '错误摘要可链接回字段，成功与服务公告使用合适的消息区，而不只靠颜色或短时浮条。']
    ],
    source: { label: 'GOV.UK Design System', url: 'https://design-system.service.gov.uk/' },
    patterns: {
      navigation: {
        variant: 'underline', name: 'Service Navigation', nameZh: '服务导航',
        techniqueZh: '在服务标题下列出少量同级入口，以粗边线标明当前位置，独立保留黄色键盘焦点。这里切换示例面板；线上使用可访问链接和 aria-current。',
        tags: ['GOVUK Frontend', 'public service', '公共服务']
      },
      controls: {
        variant: 'button', name: 'Primary Button', nameZh: '主要操作按钮',
        techniqueZh: '绿色实底配下缘硬阴影，键盘聚焦时反转为黄底黑字。按钮用「保存并继续」这样的动词说明后果，不将普通文字链接伪装成提交。',
        tags: ['govukButton', 'yellow focus', '高对比焦点']
      },
      surface: {
        variant: 'list', name: 'Summary List', nameZh: '摘要列表',
        techniqueZh: '对齐条目和附加信息，用横线维持行关系。正式只读键值摘要用 dl、dt、dd；若多行都有「更改」，为每个链接补上对应字段名。',
        tags: ['summary list', 'description list', '表单复核']
      },
      feedback: {
        variant: 'banner', name: 'Notification Banner', nameZh: '通知横幅',
        techniqueZh: '在服务内容前方展示重要消息；完整的通知横幅分开写标题和说明。字段校验不能由横幅代替，应在错误摘要和出错字段同时标明并建立链接。',
        tags: ['Error Summary', 'notification banner', '错误摘要']
      },
      motion: {
        variant: 'snap', name: 'Instant State Change', nameZh: '即时状态切换',
        techniqueZh: '示例不做位置补间，立即给出新状态。公共服务流程优先保证内容、焦点和状态通知都可用，不让过渡成为阅读结果的前置条件。',
        tags: ['reduced motion', 'instant feedback', '无补间']
      }
    }
  },
  {
    id: 'elastic-eui', group: 'system', name: 'Elastic UI', nameZh: 'Elastic UI · EUI',
    summaryZh: '面向搜索与可观测性：让筛选条件贴近结果、仪表板按问题分区；用深色数据台比较图表与控件层级。',
    traits: [
      ['结构', '查询、筛选、时间范围在结果之前，面板标题说明其指标和测量范围。'],
      ['色阶', '深色表面之间保留可辨边界，交互蓝与数据序列色分离。'],
      ['密度', '紧凑表格适合重复比较；以等宽数字对齐指标，同时让标题和标签保持可读。'],
      ['反馈', '局部异常使用带说明的 Callout；异步结果与短时确认各有位置。']
    ],
    source: { label: 'Elastic UI Framework', url: 'https://eui.elastic.co/' },
    patterns: {
      navigation: {
        variant: 'segmented', name: 'Button Group Filters', nameZh: '并列筛选按钮',
        techniqueZh: '把少量互斥的结果视角收进同一按钮组，并保持当前项在结果区域上方可见。此例以标签页关联内容；真实多选筛选应换成独立的勾选状态。',
        tags: ['EuiButtonGroup', 'Kibana', '可观测性']
      },
      controls: {
        variant: 'checkbox', name: 'Filter Checkbox', nameZh: '筛选复选框',
        techniqueZh: '把可独立叠加的条件设计为复选框。改变条件后同时更新可读结果与筛选计数，真实异步查询要区分载入、空结果和失败三种状态。',
        tags: ['EuiCheckbox', 'faceted filters', '多条件筛选']
      },
      surface: {
        variant: 'grid', name: 'Dashboard Panels', nameZh: '仪表板面板网格',
        techniqueZh: '网格对齐面板标题和指标，缩窄时降低列数而不是压小文字。有数据图时补充单位、时间区间与可读摘要；示意线并非 EUI 图表组件。',
        tags: ['EuiPanel', 'Elastic Charts', '数据面板']
      },
      feedback: {
        variant: 'inline', name: 'Callout', nameZh: '行内反馈提示',
        techniqueZh: '让反馈贴近受影响的面板，用明确标题与图标传达语义。部分数据失败时保留仍可用的结果，并注明受影响的范围与可能的恢复操作。',
        tags: ['EuiCallout', 'observability', '部分失败']
      },
      motion: {
        variant: 'lift', name: 'Panel Focus Lift', nameZh: '面板微抬升',
        techniqueZh: '示例用小幅上移区分活动面板，不改变网格高度。若应用到真实控件，选中还需使用边线与文本，不把阴影或位移当作唯一状态信号。',
        tags: ['elevation', 'panel selection', '抬升反馈']
      }
    }
  }
);
