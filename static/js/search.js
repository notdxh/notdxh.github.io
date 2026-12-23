// 安全访问 localStorage，避免隐私模式等环境抛错
function getStorage(key) {
  try {
    return window.localStorage.getItem(key)
  } catch (e) {
    return null
  }
}

function setStorage(key, value) {
  try {
    window.localStorage.setItem(key, value)
  } catch (e) {}
}

function removeStorage(key) {
  try {
    window.localStorage.removeItem(key)
  } catch (e) {}
}

// 加载所有文章数据，优先使用 localStorage 缓存
function loadAllPostData(callback) {
  var db = getStorage('db')
  var dbVersion = getStorage('dbVersion')
  if (db && dbVersion == blog.buildAt) {
    callback ? callback(db) : ''
    return
  }

  removeStorage('dbVersion')
  removeStorage('db')

  blog.ajax(
    {
      timeout: 20000,
      url: blog.baseurl + '/static/xml/search.xml'
    },
    function (data) {
      setStorage('db', data)
      setStorage('dbVersion', blog.buildAt)
      callback ? callback(data) : ''
    },
    function () {
      console.error('全文检索数据加载失败...')
      callback ? callback(null) : ''
    }
  )
}

// 搜索功能
blog.addLoadEvent(function () {
  var titles = []
  var contents = []
  // 中文输入法组合输入锁
  var inputLock = false
  var input = document.getElementById('search-input')
  if (!input) {
    return
  }

  var loadingDOM = document.querySelector('.page-search h1 img')
  if (loadingDOM) {
    loadingDOM.style.opacity = 1
  }

  loadAllPostData(function (data) {
    if (loadingDOM) {
      loadingDOM.style.opacity = 0
    }
    if (!data) {
      return
    }
    titles = parseTitle()
    contents = parseContent(data)
    search(input.value)
  })

  function parseTitle() {
    var arr = []
    document.querySelectorAll('.list-search .title').forEach(function (title) {
      arr.push(title.textContent)
    })
    return arr
  }

  function parseContent(data) {
    var arr = []
    var doc = null
    if (window.DOMParser) {
      try {
        doc = new DOMParser().parseFromString(data, 'application/xml')
      } catch (e) {
        doc = null
      }
    }
    if (doc && !doc.querySelector('parsererror')) {
      doc.querySelectorAll('item, li').forEach(function (node) {
        arr.push(node.textContent || '')
      })
      return arr
    }
    var root = document.createElement('div')
    root.innerHTML = data
    root.querySelectorAll('item, li').forEach(function (node) {
      arr.push(node.textContent || '')
    })
    return arr
  }

  // 在纯文本上匹配并转义 HTML，避免匹配到实体且保留原文大小写
  function highlightText(text, regex) {
    var result = ''
    var lastIndex = 0
    var match
    regex.lastIndex = 0
    while ((match = regex.exec(text)) !== null) {
      result += blog.encodeHtml(text.slice(lastIndex, match.index))
      result += '<span class="hint">' + blog.encodeHtml(match[0]) + '</span>'
      lastIndex = match.index + match[0].length
      if (match[0].length === 0) {
        regex.lastIndex++
      }
    }
    result += blog.encodeHtml(text.slice(lastIndex))
    return result
  }

  function search(key) {
    key = blog.trim(key)

    var doms = document.querySelectorAll('.list-search li')
    for (var i = 0; i < doms.length; i++) {
      var title = titles[i] || ''
      var content = contents[i] || ''
      var dom_li = doms[i]
      var dom_title = dom_li.querySelector('.title')
      var dom_content = dom_li.querySelector('.content')

      dom_title.textContent = title
      dom_content.textContent = ''

      if (key === '') {
        dom_li.setAttribute('hidden', '')
        continue
      }
      var hide = true
      var escapedReg = blog.encodeRegChar(key)
      var r1 = new RegExp(escapedReg, 'gi')
      var r2 = new RegExp(escapedReg, 'i')

      // 标题全局高亮
      if (r2.test(title)) {
        hide = false
        dom_title.innerHTML = highlightText(title, r1)
      }
      // 内容定位首个命中，截取前后共约 100 字符后高亮
      var cResult = r2.exec(content)
      if (cResult) {
        hide = false
        var index = cResult.index
        var leftShifting = 10
        var left = index - leftShifting
        var right = index + (100 - leftShifting)
        if (left < 0) {
          right = right - left
          left = 0
        }
        var snippet = content.substring(left, right)
        dom_content.innerHTML = highlightText(snippet, r1) + '...'
      }
      // 仅标题命中时展示正文前 100 字符
      if (!cResult && !hide && content) {
        dom_content.textContent = content.substring(0, 100) + '...'
      }
      if (hide) {
        dom_li.setAttribute('hidden', '')
      } else {
        dom_li.removeAttribute('hidden')
      }
    }
  }

  blog.addEvent(input, 'input', function (event) {
    if (!inputLock) {
      search(event.target.value)
    }
  })

  blog.addEvent(input, 'compositionstart', function () {
    inputLock = true
  })

  blog.addEvent(input, 'compositionend', function (event) {
    inputLock = false
    search(event.target.value)
  })
})
