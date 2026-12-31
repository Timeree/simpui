(() => {
  const pattern = (variant, name, nameZh, descriptionZh, techniqueZh, tags) => ({
    variant, name, nameZh, descriptionZh, techniqueZh, tags,
  });

  const styles = [
    {
      id: 'swiss-style', name: 'Swiss Style', nameZh: '瑞士国际主义',
      aliases: ['International Typographic Style', 'Swiss Modernism', '瑞士风格', '瑞士现代主义', '国际主义平面风格'],
      summaryZh: '国际主义平面风格的界面转译：统一左缘与基线，用黑白字阶、非对称网格和一处红色组织信息。',
      traits: [
        ['版式', '标题和正文共用左对齐基准；留出不等宽的空栏，用位置与字阶形成层级。'],
        ['字体', '新怪诞无衬线、紧凑大标题、短字阶；中文保留正常字距。'],
        ['控件', '细线用于对齐，红线用于提亮当前项；复选框还有勾形，焦点不借用选中线。'],
        ['动效', '沿网格轴平移，落点与相邻模块的边缘一致，不使用回弹。'],
      ],
      patterns: {
        navigation: pattern('underline', 'Baseline Tabs', '共基线标签', '标签和细线共享一条水平基线，粗一点的红线标明当前项。', '用底边代替整块底色；让当前项有不同线重，键盘焦点另绘外框。', ['baseline', '下划线标签']),
        controls: pattern('checkbox', 'Grid-aligned Checkbox', '网格复选框', '方框、勾形与文字在同一行对齐。', '使用原生复选框，方形触发区保持明确边界；勾形与颜色共同说明选中。', ['grid', '复选框']),
        surface: pattern('grid', 'Typographic Grid', '字阶模数网格', '等宽列建立秩序，标题和说明用字阶而不是投影区分。', '使用等分网格与统一间隙，所有卡片沿共同左缘排列；窄宽度下允许换行。', ['modular grid', '对齐']),
        feedback: pattern('inline', 'Baseline Status', '基线内联状态', '结果留在动作旁，用对齐和一道竖线标出新信息。', '在原内容流中显示短状态文字；左缘竖线只作提示，不能代替反馈措辞。', ['inline status', '原位反馈']),
        motion: pattern('slide', 'Grid-axis Slide', '网格轴平移', '位移沿单一方向发生，像模块移入下一格。', '只过渡 transform；使用不回弹的缓动，减少动态效果时直接呈现结果。', ['translation', '单轴平移']),
      },
    },
    {
      id: 'bauhaus', name: 'Bauhaus', nameZh: '包豪斯',
      summaryZh: '用圆、直边方块和红黄蓝构建模块：几何形不仅是装饰，也负责划分结构。',
      traits: [
        ['版式', '把不等大的矩形、圆形和直角当成一套可重组的构件。'],
        ['字体', '几何无衬线与清楚的字重；标题偏紧，模块标签保持平实。'],
        ['控件', '圆形标记、方形操作区各有分工；即使去掉颜色，当前项也有明确轮廓。'],
        ['动效', '让基本形体在同一中心缩放；避免多种轴向同时变化。'],
      ],
      patterns: {
        navigation: pattern('rail', 'Modular Navigation Rail', '几何模块导航轨', '侧边导航像一条构件带，方形区块给选中项让出位置。', '让导航轨与内容区分栏；选中项保留文字，并同时改变填色和边缘线重。', ['geometry', '几何排版']),
        controls: pattern('button', 'Primary-shape Button', '原色几何按钮', '矩形按钮保留清楚的触发区，色块只用来强调操作。', '控制形状种类，保持硬直角；按压和键盘聚焦分别用边缘变化与外轮廓表示。', ['primary colors', '几何控件']),
        surface: pattern('grid', 'Geometric Module Grid', '几何构件网格', '等宽格里交替放置不同颜色的短边条，文字仍保持一致顺序。', '用网格维持阅读顺序；彩色条在正文外沿，不能改变各格的含义或键盘顺序。', ['modular composition', '几何构成']),
        feedback: pattern('banner', 'Signal Block Banner', '信号色块横幅', '横幅占据版面上沿，像一块独立的信号模块。', '给顶部提示留出空间，避免覆盖触发按钮；明底深字，并把语义写成短句。', ['banner', '信号色']),
        motion: pattern('scale', 'Geometric Scale', '几何中心缩放', '同一基本形体从中心缩放，显示状态变化。', '保留中心与边界方向；使用 transform 缩放，减少动效时直接显示目标形态。', ['scale', '形状']),
      },
    },
    {
      id: 'minimalism', name: 'Minimalism', nameZh: '极简主义',
      summaryZh: '先减少同时出现的信息，再用留白、字重和一个明确操作建立层级；不是只把颜色去掉。',
      traits: [
        ['版式', '缩短阅读行长，保留较大段间距；去掉不影响理解的卡片框。'],
        ['字体', '低调的无衬线、松开的行距，依赖字阶而不是连续加粗。'],
        ['控件', '主操作保持可辨边界；选择与键盘焦点各有标记，不为极简而删掉状态。'],
        ['动效', '轻淡入淡出，不让主阅读面跟随次要操作移动。'],
      ],
      patterns: {
        navigation: pattern('underline', 'Quiet Underline Tabs', '轻量下划线导航', '没有整条导航底框，仅当前项带短下划线。', '让文字承担大部分识别任务，选中项增加下沿标记；视觉轻量不缩小命中区域。', ['quiet navigation', '减法']),
        controls: pattern('switch', 'Position Toggle', '位置式开关', '圆点的位置与轨道填色共同说明开关状态。', '保持两端行程和边界清楚，状态留给语义化控件；静音的配色不等于降低对比。', ['switch', '位置状态']),
        surface: pattern('list', 'Whitespace List', '留白列表', '不画卡片边框，靠行间距和字阶区分记录。', '对齐同行内容，组间距大于组内间距；用语义容器保留结构，不用装饰线补救。', ['negative space', '负空间']),
        feedback: pattern('inline', 'Quiet Inline Confirmation', '轻量原位确认', '提示紧挨操作出现，不另外占据一个浮层。', '用一句短状态文字保持焦点所在，不靠透明度让提示难以辨认。', ['inline confirmation', '原位确认']),
        motion: pattern('fade', 'Quiet Fade', '轻淡入淡出', '状态切换只改变透明度，不搬动布局。', '过渡 opacity；让切换前后依旧可辨，减少动态效果时直接切换。', ['opacity', '淡入淡出']),
      },
    },
    {
      id: 'flat-design', name: 'Flat Design', nameZh: '扁平设计',
      aliases: ['Flat UI', '扁平化', '扁平化设计'],
      summaryZh: '在同一平面上用实色、边界和图文组织功能，不用光源、斜面或投影解释层级。',
      traits: [
        ['版式', '用相邻的不透明色块划分功能区；行距和块间距比深度更重要。'],
        ['字体', '中等字重、清楚标签，避免用极细字体帮彩色背景降噪。'],
        ['控件', '选择态有实色承托，同时保留图文与轮廓；禁用态不单靠洗白文字。'],
        ['动效', '允许平面方向提示，但不通过虚构高度表示切换。'],
      ],
      patterns: {
        navigation: pattern('tabbar', 'Flat Color Tab Bar', '实色底部标签栏', '底部入口排在同一平面，当前项有清楚的实色承托。', '底栏各项占相同宽度；保持所有标签可读，选中和聚焦各占不同的视觉线索。', ['tab bar', '扁平底栏']),
        controls: pattern('button', 'Solid Fill Button', '实心色块按钮', '按钮以整块实色表示操作，不靠斜面产生深度。', '在按压和聚焦时改变实色或外框；文字始终用与填色配对的高对比颜色。', ['flat button', '纯色按钮']),
        surface: pattern('cards', 'Planar Cards', '平面色块卡片', '记录由明确间隙和实色面分隔，不悬浮。', '每张卡片使用无渐变填色，文本与图块共享相同内边距，卡片之间不用叠影。', ['color blocking', '色块分组']),
        feedback: pattern('snackbar', 'Solid Snackbar', '实色操作提示条', '底部深色条说明保存结果，并提供撤销操作。', '让消息和撤销入口都与实色背景保持清楚对比，不靠影子分隔。', ['snackbar', 'undo', '操作反馈']),
        motion: pattern('slide', 'Planar Slide', '平面滑移', '色块沿平面切换，不用投影强度模拟升高。', '隔离位移与周边文本布局，只更新 transform；减少动态效果时直接切换。', ['directional motion', '平面位移']),
      },
    },
    {
      id: 'glassmorphism', name: 'Glassmorphism', nameZh: '玻璃拟态',
      aliases: ['Frosted Glass UI', '毛玻璃', '玻璃态'],
      summaryZh: '一层带染色的半透明玻璃掠过有色背景，后景细节被柔化，前景文字保持清晰。',
      traits: [
        ['版式', '画面里要有可见的后景；留出玻璃边界，才能看出两层在不同平面。'],
        ['材质', '先设浅色不透明回退，再在支持时加半透明底、背景模糊和内高光。'],
        ['控件', '操作按钮用高对比实色；不让滑块、焦点和正文随背景花纹变得难辨。'],
        ['动效', '只抬升前景层，不逐帧重算模糊半径；减少透明度时使用实色面。'],
      ],
      patterns: {
        navigation: pattern('pill', 'Frosted Pills', '玻璃胶囊导航', '胶囊浮在半透明面上，当前状态不靠模糊程度表达。', '次级入口保留较稳定的浅底，当前项用实体强调色；外框留出键盘焦点的间距。', ['translucent navigation', '胶囊标签']),
        controls: pattern('slider', 'Opaque Indicator Slider', '实色指示滑块', '滑块位于玻璃面上，指示与数值保持足够清楚。', '保留原生范围输入和可见读数，用 accent-color 区分当前值，不能靠模糊辨认轨道。', ['range input', '数值滑块']),
        surface: pattern('panel', 'Frosted Glass Panel', '毛玻璃面板', '选择项目，在同一片玻璃上的读数区查看结果。', '透明底叠加 backdrop-filter: blur()；不支持滤镜或偏好减少透明度时回退为实色。', ['backdrop blur', '背景模糊']),
        feedback: pattern('sheet', 'Layered Glass Sheet', '玻璃浮层面板', '新面板盖在原内容之上，但仍暗示下面还有一层。', '把模糊限制在浮层范围，玻璃染色足以保护文字对比；关闭入口不透明。', ['sheet', '透明层叠']),
        motion: pattern('lift', 'Pane Lift', '玻璃层抬升', '短距离抬升区分玻璃面与后景。', '移动前景容器本身，不动画化 backdrop-filter；减少动态效果时只保留状态变化。', ['elevation', '移层']),
      },
    },
    {
      id: 'neumorphism', name: 'Neumorphism / Soft UI', nameZh: '新拟态',
      aliases: ['Soft UI', '软界面', '软拟态'],
      summaryZh: '表面与底色同源，通过一亮一暗两道柔边表现凸起与凹陷；边界和状态仍需额外提示。',
      traits: [
        ['版式', '同色底上的相邻凸面需要留出投影空间；不要堆满浮起的部件。'],
        ['材质', '假定光从左上方过来：外投影产生凸起，反向的内投影产生凹槽。'],
        ['控件', '轨道、文本与焦点轮廓不跟着投影变淡；按下不能只靠阴影反转。'],
        ['动效', '短促回弹只帮助追踪一处状态变化，凹凸仍由静态边缘说明。'],
      ],
      patterns: {
        navigation: pattern('segmented', 'Recessed Segments', '凹槽分段导航', '连续凹槽承托相邻选项，选中项用实色填充。', '把双向内影放在轨道容器，而不是每个分段都挖一个洞；选中项增加实色和字重。', ['recessed control', '凹槽分段']),
        controls: pattern('switch', 'Recessed Toggle', '凹面开关', '轨道像压入底板，钮帽仍有可辨边缘。', '关闭轨道采用内影；开启增加颜色和位置变化，焦点轮廓留在凹槽外。', ['toggle', '凹面控件']),
        surface: pattern('cards', 'Soft Relief Cards', '同色浮雕卡片', '卡片与画布同底色，成对阴影表现统一光源下的微凸起。', '用小范围高光与投影沿相反轴向叠放；用稳定对比的文字承载信息。', ['dual shadows', '柔边浮雕']),
        feedback: pattern('inline', 'Recessed Status', '凹面状态条', '文字状态出现在低于控件的浅凹槽，而不是另一个凸起按钮。', '状态条降低视觉层级，但文字仍有足够对比；不要把非交互消息画成按钮。', ['inset shadow', '凹槽反馈']),
        motion: pattern('spring', 'Soft Spring', '轻回弹', '短暂回弹使状态变化可追踪，停止后由静态形态传达结果。', '用小幅 transform 变化模拟弹性；避免多个部件同时反弹，尊重减少动态效果。', ['spring motion', '软弹性']),
      },
    },
    {
      id: 'skeuomorphism', name: 'Skeuomorphism', nameZh: '拟物设计',
      aliases: ['Skeuomorphic UI', '拟物化', '拟物化设计'],
      summaryZh: '借实体仪表盘的旋钮、标尺与金属面说明用法；质感服务于操作预期，而不是堆纹理。',
      traits: [
        ['版式', '像硬件工作台一样，让厚外框包住操作面、读数面和一组同类键。'],
        ['材质', '木质外框、带高光的金属边、内凹深色操作面，材料明确不同。'],
        ['控件', '滑动时保留数字读数；按键的高光和边缘可变，标签始终清楚。'],
        ['动效', '短行程缩放像按键行程，不把整个仪表盘做成大幅弹跳。'],
      ],
      patterns: {
        navigation: pattern('segmented', 'Instrument Presets', '仪表预设键', '分段入口看起来像安装在同一条槽里的预设键。', '用同一侧高光统一光源，当前键保持明确填色与内凹边；勿把装饰边当命中区。', ['hardware keys', '预设按键']),
        controls: pattern('slider', 'Instrument Fader', '仪表推子', '有刻度的长轨和防滑纹键帽借用仪表推杆的形态。', '给原生范围输入添加凹槽轨和条纹指握，保留方向键调节、可见读数和焦点外框。', ['fader', '物理隐喻']),
        surface: pattern('panel', 'Recessed Instrument Panel', '内嵌仪表面板', '内容装在有边缘厚度的凹面中，而不是画在木纹上。', '用内阴影和清楚外框区别操作面与外壳；在低纹理的内表面放正文。', ['instrument panel', '仪表台']),
        feedback: pattern('banner', 'Instrument Status Plate', '仪表状态铭牌', '状态条像面板上的铭牌，但由真实文字说明结果。', '先保证深浅对比，再加金属高光边；区分装饰提示灯和可操作控件。', ['status plate', '仪表提示']),
        motion: pattern('scale', 'Mechanical Press', '机械式按压', '物体在原位略微缩小或复原，模拟一小段行程。', '变换围绕自身中心，不触发周边排版；减少动态效果时不要求缩放才能辨认状态。', ['tactile motion', '机械按压']),
      },
    },
    {
      id: 'neo-brutalism', name: 'Neo-Brutalism', nameZh: '新粗野主义',
      aliases: ['Neobrutalism', '新野兽派', '新粗犷主义', '粗野主义'],
      summaryZh: '用高反差配色、粗描边和不模糊的错位影表现部件边界，按下时影子立刻变短。',
      traits: [
        ['版式', '大而直接的标题、紧靠的粗线与不均等的色块；留出硬影的外伸空间。'],
        ['材质', '硬影不模仿真实光线，是一种直白的层级标记。'],
        ['控件', '按下有下沉和影距变化；焦点用更外侧的双色轮廓，不与墨线混淆。'],
        ['动效', '用切步或即时响应；减少动态效果时只改边缘和影距。'],
      ],
      patterns: {
        navigation: pattern('rail', 'Hard-edge Navigation Rail', '硬边导航轨', '粗线把垂直入口与内容区分开，当前项像一张高对比标签。', '保留每项文字与边界；标签选中后增加填色和线重，避免仅以影子表示选中。', ['sticker navigation', '硬边标签']),
        controls: pattern('button', 'Offset-shadow Button', '错位硬影按钮', '按压短暂缩小影距，边缘仍旧利落。', '用无模糊偏移阴影模拟压到下沿；减少动态效果时取消位移，保留静态视觉状态。', ['hard shadow', '硬投影']),
        surface: pattern('cards', 'Hard-border Cards', '粗描边卡片', '实体色卡片各自带黑边和硬影，间距不会被硬影吞掉。', '用统一的边宽和偏移值；网格间距比投影更宽，确保邻近内容和焦点不重叠。', ['outlines', '粗轮廓']),
        feedback: pattern('alert', 'High-impact Alert', '强对比提示框', '明确的框体和标题强调提示，按钮仍与普通状态一致。', '用高对比色面和明确的动作标签；避免用装饰色或惊叹号代替文字。', ['alert', '强边界']),
        motion: pattern('snap', 'Hard Snap', '直接切步', '切换突然落到目标位置，没有柔滑回弹。', '用阶跃式缓动而非延长过渡；减少动态效果时立即呈现结果。', ['step easing', '硬切动效']),
      },
    },
    {
      id: 'editorial', name: 'Editorial Design', nameZh: '编辑式设计',
      aliases: ['Editorial UI', 'Magazine Layout', '杂志排版', '刊物设计'],
      summaryZh: '把应用当成一期可读的刊物：衬线刊名、栏线、次级小字和有节奏的段落组织阅读。',
      traits: [
        ['版式', '用页眉、栏线和分栏暗示阅读顺序；保留单栏的窄屏正文。'],
        ['字体', '衬线大标题配克制的小字号无衬线标签，正文不做全大写。'],
        ['材质', '纸色底和淡墨色用于分层，不让纸张纹理钻进正文；用少量朱红作校记。'],
        ['动效', '以短淡变提示阅读位置更新，不添加妨碍连续阅读的拟真翻页。'],
      ],
      patterns: {
        navigation: pattern('underline', 'Section Index Tabs', '刊物分节索引', '标签像栏目索引，当前位置有清楚的下沿标记。', '栏目标签用紧凑无衬线，标题则用较大衬线；选中线与键盘焦点轮廓彼此独立。', ['index tabs', '栏目索引']),
        controls: pattern('checkbox', 'Proofing Checkbox', '校样复选框', '方框像页边的校记，但仍有可读标签与显式勾形。', '原生复选框保留语义，避免把校记红色当作唯一反馈；焦点外框与细栏线区分。', ['proof marks', '校样标记']),
        surface: pattern('list', 'Editorial Index', '编辑式索引列表', '按篇章标题和小字说明展开条目，像一页目录。', '条目采用统一左缘与行间规则；主次信息靠字阶区分，不用标题色表达含义。', ['reading hierarchy', '目录']),
        feedback: pattern('inline', 'Margin Note', '原位页边批注', '状态以同页批注的语气出现在原操作旁。', '用一条竖线与较小但足够清楚的文字分隔批注；提示仍在正常阅读顺序中。', ['marginalia', '旁注']),
        motion: pattern('fade', 'Editorial Fade', '段落淡变', '更新暂由淡变标出，阅读位置不随版面移动。', '保持原行框的布局，仅过渡透明度；不需要动效也能理解更新。', ['fade transition', '阅读节奏']),
      },
    },
    {
      id: 'terminal', name: 'Terminal UI', nameZh: '终端风格',
      aliases: ['CLI', 'TUI', 'Console UI', '命令行', '终端界面'],
      summaryZh: '等宽文字、低亮暗底与可扫读的输出行强调状态和顺序；这是命令行视觉语法，不是实际终端。',
      traits: [
        ['版式', '左缘、缩进和等宽数字建立记录顺序；不用过密的小字伪造终端质感。'],
        ['材质', '深色平面配清晰的磷光色；细栅格留在文字区域外，不闪屏。'],
        ['控件', '当前项用反白或边界，焦点另给亮色外框；中文保持可读的系统回退字体。'],
        ['动效', '保持输出稳定，以直接切换近似写入结果，不加跳动光标。'],
      ],
      patterns: {
        navigation: pattern('rail', 'Command Rail', '命令式导航轨', '入口纵向排列，像一列受限选择，而不要求记住命令。', '使用等宽列、对齐与实体反白标记当前项；保留语义化导航，不把真实输入交给装饰界面。', ['command menu', '命令菜单']),
        controls: pattern('checkbox', 'Binary Flag', '二值旗标复选框', '勾形好比一个打开的旗标，旁边保留完整文字。', '复用原生二值控件的语义和键盘操作，以勾形和高对比边界双重标记。', ['boolean flag', '开关参数']),
        surface: pattern('list', 'Console Record List', '控制台记录列表', '记录逐行纵向排开，虚线像输出分隔而非卡片边。', '对齐等宽数字，细虚线划分记录；在窄屏仍换行，不横向截断。', ['log layout', '输出行']),
        feedback: pattern('inline', 'Inline Status Line', '内联结果行', '在原位置显示清楚的结果行，不移动焦点去读弹窗。', '状态用完整文字，装饰光标不闪烁；非错误结果可由礼貌状态播报传达。', ['status line', '控制台反馈']),
        motion: pattern('snap', 'Console Snap', '控制台直切', '直接替换状态形态，近似终端刷新一行。', '用短阶跃过渡模拟离散更新，不使用扫描闪烁、持续光标或闪光效果。', ['discrete update', '无闪烁']),
      },
    },
    {
      id: 'retro-computing', name: 'Retro Computing', nameZh: '复古桌面',
      aliases: ['Retro GUI', '90s Desktop', '复古计算机', '经典桌面', '像素界面'],
      summaryZh: '青绿桌布、深蓝标题条和像素式斜面表达早期桌面 GUI 的窗口、对话框和按键层次。',
      traits: [
        ['版式', '将窗口放在有独立底色的桌布上，标题条属于窗口而不是整张桌面。'],
        ['材质', '亮左上、暗右下的硬边营造抬高感；内嵌内容将光暗反转。'],
        ['控件', '经典方形按钮按下翻转斜面，焦点框比装饰斜面更突出；文字不刻意像素化。'],
        ['动效', '保持离散、快速、无拖尾；不要求用户靠动画识别窗口状态。'],
      ],
      patterns: {
        navigation: pattern('segmented', 'Beveled Tabs', '斜面分段标签', '并排的方形标签像旧式桌面面板里的按钮带。', '保持成组边界；选中态使用凹入边与浅蓝底，非仅反转一像素投影。', ['beveled tabs', '凸缘分段']),
        controls: pattern('button', 'Beveled Push Button', '凸缘按键', '键帽边缘翻转光暗，模拟按钮被按入面板。', '在外部亮暗边上加一层内侧像素边，不动文字度量；键盘焦点单独绘制。', ['bevel', '复古按键']),
        surface: pattern('panel', 'Sunken Desktop Panel', '内沉式桌面面板', '项目选中结果出现在窗框内一块边缘内折的状态区中。', '用方向相反的内影表示凹陷，浅底与文字的对比不随外框深浅改变。', ['inset frame', '桌面窗口']),
        feedback: pattern('alert', 'Desktop Dialog', '复古桌面对话框', '实体面板、醒目标题与方形按钮像早期 GUI 的对话框。', '让标题、正文和确认动作分别占位；复古外观不替代现代的对话框焦点与关闭行为。', ['modal dialog', '经典窗口']),
        motion: pattern('snap', 'Pixel Snap', '像素式跳变', '物体在几个清楚的状态间切换，不保留运动拖尾。', '将运动压缩到短阶跃；减少动态效果时直接更新到终点。', ['stepped motion', '跳变']),
      },
    },
  ];

  (window.SIMPUI_STYLE_PACKS ??= []).push(...styles.map(style => ({ group: 'visual', ...style })));
})();
