const projects = [
  {
    id: 'customer-service', title: '多 Agent 电商智能客服系统', verb: '理解复合请求',
    intro: '一次提问，同时查订单状态和退货规则。',
    image: 'customer-service.png', alt: '多租户客服工单界面',
    source: 'https://github.com/liunian66666/support-multiagent', sourceLabel: '项目仓库',
    evidence: '简历评测 · 10 条固定长对话的关键锚点 12/30 → 28/30；24 道固定中文题中，无答案题的片段拒绝 2/12 → 11/12。',
    variants: ['本人订单 · 政策适用', '本人订单 · 政策不适用'],
    steps: [
      {title:'接收咨询', text:'「我的订单 A102 发货了吗？收到后能退吗？」'},
      {title:'拆分请求', text:'Supervisor 将订单和退货政策分别交给对应 Agent。',
       branches:[['订单路径','业务接口核验订单属于当前客户，返回「已发货」。'],['政策路径','Qdrant 召回后核对发布状态、商品范围和有效期。']]},
      {title:'汇合并检查', text:['Reviewer 确认订单结果与适用政策都有依据。','Reviewer 保留订单结果，拦下不适用于该商品的政策片段。']},
      {title:'返回答复', text:['订单已发货。示例政策适用于该商品，页面附上政策依据供核对。','订单已发货。目前没有可确认适用的退货政策，可转人工核实。']}
    ]
  },
  {
    id:'data-analysis', title:'企业数据分析 Agent · DeepEye-SQL', verb:'查询并核对数据',
    intro:'沿着一次历史运行，查看问题、指标口径、SQL 和只读查询结果。',
    image:'deepeye-sql-results.png', alt:'DeepEye-SQL 历史运行结果页',
    source:'../deepeye-sql/', sourceLabel:'打开完整历史回放',
    evidence:'简历评测 · 指标检索 Recall@3、MRR 0.567 → 0.985；BIRD-dev 五库固定抽样 50 题，执行准确率 60% → 76%。',
    recorded:true
  },
  {
    id:'chiron', title:'Chiron · 求职决策与面试 Agent', verb:'开展多轮判断',
    intro:'从岗位要求和简历出发，走完匹配判断、定向提问和面试复盘。',
    image:'chiron-interview.webp', alt:'Chiron 定向模拟面试界面',
    steps:[
      {title:'载入示例简历与岗位',text:'候选人做过电商订单项目。目标后端岗位要求掌握 Redis 缓存和一致性处理。'},
      {title:'形成匹配判断',text:'简历提供了订单与缓存使用证据。缓存删除失败后的恢复能力需要在面试中验证。'},
      {title:'进行定向追问',text:'「数据库更新成功了，但删缓存失败，你怎么处理？」示例回答提到异步重试，面试官继续追问如何保证重试幂等。'},
      {title:'生成复盘建议',text:'已覆盖缓存更新的基本流程。建议补充重试幂等、失败告警以及最终一致性的验证方式。'}
    ]
  },
  {
    id:'labpilot', title:'LabPilot · 科研协作助手', verb:'生成可审阅的交付物',
    intro:'从组会纪要提取任务与进展，并把原文依据带进周报。',
    image:'labpilot.png', alt:'LabPilot 周报草稿界面',
    source:'https://liunian66666.github.io/LabPilot/', sourceLabel:'打开 LabPilot 交互预览',
    steps:[
      {title:'载入组会纪要',text:'「本周完成样本清洗，周五前补齐缺失值说明。」'},
      {title:'提取任务和原文',text:'创建待办「补齐缺失值说明」，截止时间为周五。待办保留纪要原文。'},
      {title:'从进展生成周报',text:'本周完成样本清洗。缺失值说明待补充，周报草稿保留两项状态及其出处。'},
      {title:'确认草稿版本',text:'核对草稿后可进入发送确认。此示例只展示确认状态。'}
    ]
  },
  {
    id:'support-agent', title:'Support Agent · 售后工作流', verb:'审批后执行业务',
    intro:'跟踪一笔演示退款如何从订单查询流转到审批、执行或人工处理。',
    image:'support-agent.png', alt:'Support Agent 演示订单与执行轨迹',
    variants:['批准退款','拒绝并转人工'],
    steps:[
      {title:'接收退款申请',text:'客户反馈演示订单 S205 商品破损，申请退款。'},
      {title:'整理订单和申请',text:'订单工具返回演示库中的订单状态。退款 Agent 保存审批所需的订单和操作参数。'},
      {title:'记录人工审批',text:['审批人批准该笔演示退款。','审批人拒绝自动执行，并将申请交给人工坐席复核。']},
      {title:'返回业务状态',text:['演示库更新退款状态，记录操作结果以避免重复处理。','保留订单状态，创建人工处理工单，并在轨迹中记录转交原因。']}
    ]
  },
  {
    id:'code-review', title:'Code Review Agent', verb:'复核代码与结果',
    intro:'查看一份示例 PR 的变更、审查问题和修正建议。',
    steps:[
      {title:'载入示例 PR',text:'改动为订单详情增加状态展示，审查范围为这次变更。'},
      {title:'定位核心变更',text:'优先审查订单读取和状态展示，把文档更新放在后面。', code:'def order_status(order):\n    return order.status'},
      {title:'给出行级意见',text:'第 2 行直接访问属性。查询可能返回空值，建议在读取状态前处理未找到订单的情况。'},
      {title:'汇总审查结果',text:'需要处理一个空值分支。建议补充「订单不存在」用例后再合并。'}
    ]
  }
];
