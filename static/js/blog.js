// 打印主题标识,请保留出处
;(function () {
  var style1 = 'background:#4BB596;color:#ffffff;border-radius: 2px;'
  var style2 = 'color:auto;'
  var author = ' TMaize'
  var github = ' https://github.com/TMaize/tmaize-blog'
  var build = ' ' + blog.buildAt.substr(0, 4)
  build += '/' + blog.buildAt.substr(4, 2)
  build += '/' + blog.buildAt.substr(6, 2)
  build += ' ' + blog.buildAt.substr(8, 2)
  build += ':' + blog.buildAt.substr(10, 2)
  console.info('%c Author %c' + author, style1, style2)
  console.info('%c Build  %c' + build, style1, style2)
  console.info('%c GitHub %c' + github, style1, style2)
})()

/**
 * 工具，允许多次onload不被覆盖
 * @param {方法} func
 */
blog.addLoadEvent = function (func) {
  var oldonload = window.onload
  if (typeof window.onload != 'function') {
    window.onload = func
  } else {
    window.onload = function () {
      oldonload()
      func()
    }
  }
}

/**
 * 工具，兼容的方式添加事件
 * @param {单个DOM节点} dom
 * @param {事件名} eventName
 * @param {事件方法} func
 * @param {是否捕获} useCapture
 */
blog.addEvent = function (dom, eventName, func, useCapture) {
  if (window.attachEvent) {
    dom.attachEvent('on' + eventName, func)
  } else if (window.addEventListener) {
    if (useCapture != undefined && useCapture === true) {
      dom.addEventListener(eventName, func, true)
    } else {
      dom.addEventListener(eventName, func, false)
    }
  }
}

/**
 * 工具，DOM添加某个class
 * @param {单个DOM节点} dom
 * @param {class名} className
 */
blog.addClass = function (dom, className) {
  if (!blog.hasClass(dom, className)) {
    var c = dom.className || ''
    dom.className = c + ' ' + className
    dom.className = blog.trim(dom.className)
  }
}

/**
 * 工具，DOM是否有某个class
 * @param {单个DOM节点} dom
 * @param {class名} className
 */
blog.hasClass = function (dom, className) {
  var list = (dom.className || '').split(/\s+/)
  for (var i = 0; i < list.length; i++) {
    if (list[i] == className) return true
  }
  return false
}

/**
 * 工具，DOM删除某个class
 * @param {单个DOM节点} dom
 * @param {class名} className
 */
blog.removeClass = function (dom, className) {
  if (blog.hasClass(dom, className)) {
    var list = (dom.className || '').split(/\s+/)
    var newName = ''
    for (var i = 0; i < list.length; i++) {
      if (list[i] != className) newName = newName + ' ' + list[i]
    }
    dom.className = blog.trim(newName)
  }
}

/**
 * 工具，兼容问题，某些OPPO手机不支持ES5的trim方法
 * @param {字符串} str
 */
blog.trim = function (str) {
  return str.replace(/^\s+|\s+$/g, '')
}

/**
 * 工具，转换实体字符防止XSS
 * @param {字符串} html
 */
blog.encodeHtml = function (html) {
  var o = document.createElement('div')
  o.textContent = html
  var temp = o.innerHTML
  o = null
  return temp
}

/**
 * 工具， 转义正则关键字
 * @param {字符串} str
 */
blog.encodeRegChar = function (str) {
  // \ 必须在第一位
  var arr = ['\\', '.', '^', '$', '*', '+', '?', '{', '}', '[', ']', '|', '(', ')']
  arr.forEach(function (c) {
    var r = new RegExp('\\' + c, 'g')
    str = str.replace(r, '\\' + c)
  })
  return str
}

/**
 * 工具，Ajax
 * @param {字符串} str
 */
blog.ajax = function (option, success, fail) {
  var xmlHttp = null
  if (window.XMLHttpRequest) {
    xmlHttp = new XMLHttpRequest()
  } else {
    xmlHttp = new ActiveXObject('Microsoft.XMLHTTP')
  }
  var url = option.url
  var method = (option.method || 'GET').toUpperCase()
  var sync = option.sync === false ? false : true
  var timeout = option.timeout || 10000

  var timer
  var settled = false
  function done(fn, payload) {
    if (settled) {
      return
    }
    settled = true
    clearTimeout(timer)
    if (typeof fn === 'function') {
      fn(payload)
    }
  }

  xmlHttp.open(method, url, sync)
  xmlHttp.onreadystatechange = function () {
    if (settled || xmlHttp.readyState != 4) {
      return
    }
    if (xmlHttp.status == 200) {
      done(success, xmlHttp.responseText)
    } else {
      done(fail, {
        error: '状态错误',
        code: xmlHttp.status
      })
    }
  }
  timer = setTimeout(function () {
    done(fail, {
      error: '请求超时'
    })
    xmlHttp.abort()
  }, timeout)
  xmlHttp.send()
}

/**
 * 特效：点击页面文字冒出特效
 */
blog.initClickEffect = function (textArr) {
  function createDOM(text) {
    var dom = document.createElement('span')
    dom.innerText = text
    dom.style.left = 0
    dom.style.top = 0
    dom.style.position = 'fixed'
    dom.style.fontSize = '12px'
    dom.style.whiteSpace = 'nowrap'
    dom.style.webkitUserSelect = 'none'
    dom.style.userSelect = 'none'
    dom.style.opacity = 0
    dom.style.transform = 'translateY(0)'
    dom.style.webkitTransform = 'translateY(0)'
    return dom
  }

  blog.addEvent(window, 'click', function (ev) {
    var target = ev.target
    if (target && target.closest && target.closest('a, button, input, textarea, select')) {
      return
    }
    var text = textArr[parseInt(Math.random() * textArr.length, 10)]
    var dom = createDOM(text)

    document.body.appendChild(dom)
    var w = parseInt(window.getComputedStyle(dom, null).getPropertyValue('width'), 10)
    var h = parseInt(window.getComputedStyle(dom, null).getPropertyValue('height'), 10)

    var sh = window.pageYOffset || document.documentElement.scrollTop || document.body.scrollTop || 0
    dom.style.left = ev.pageX - w / 2 + 'px'
    dom.style.top = ev.pageY - sh - h + 'px'
    dom.style.opacity = 1

    setTimeout(function () {
      dom.style.transition = 'transform 500ms ease-out, opacity 500ms ease-out'
      dom.style.webkitTransition = 'transform 500ms ease-out, opacity 500ms ease-out'
      dom.style.opacity = 0
      dom.style.transform = 'translateY(-26px)'
      dom.style.webkitTransform = 'translateY(-26px)'
    }, 20)

    setTimeout(function () {
      if (dom && dom.parentNode) {
        dom.parentNode.removeChild(dom)
      }
      dom = null
    }, 520)
  })
}

// 新建DIV包裹TABLE
blog.addLoadEvent(function () {
  // 文章页生效
  if (document.getElementsByClassName('page-post').length == 0) {
    return
  }
  var tables = document.getElementsByTagName('table')
  for (var i = 0; i < tables.length; i++) {
    var table = tables[i]
    var elem = document.createElement('div')
    elem.setAttribute('class', 'table-container')
    table.parentNode.insertBefore(elem, table)
    elem.appendChild(table)
  }
})

// 回到顶部
blog.addLoadEvent(function () {
  var toTopDOM = document.getElementById('to-top')
  if (!toTopDOM) {
    return
  }

  function getScrollTop() {
    if (document.documentElement && document.documentElement.scrollTop) {
      return document.documentElement.scrollTop
    }
    if (document.body && document.body.scrollTop) {
      return document.body.scrollTop
    }
    return 0
  }
  function checkToShow() {
    if (getScrollTop() > 200) {
      blog.addClass(toTopDOM, 'show')
    } else {
      blog.removeClass(toTopDOM, 'show')
    }
  }
  blog.addEvent(window, 'scroll', checkToShow)
  blog.addEvent(
    toTopDOM,
    'click',
    function (event) {
      window.scrollTo(0, 0)
      event.stopPropagation()
    },
    true
  )
  checkToShow()
})

// 点击图片全屏预览
blog.addLoadEvent(function () {
  if (!document.querySelector('.page-post')) {
    return
  }
  var imgMoveOrigin = null
  var restoreLock = false
  var imgArr = document.querySelectorAll('.page-post img')

  window.addEventListener('resize', toCenter)
  window.addEventListener('keydown', function (ev) {
    if (ev.key === 'Escape' && imgMoveOrigin) {
      restore()
    }
  })

  for (var i = 0; i < imgArr.length; i++) {
    imgArr[i].addEventListener('click', imgClickEvent, true)
  }

  function prevent(ev) {
    ev.preventDefault()
  }

  function toCenter() {
    if (!imgMoveOrigin || !imgMoveOrigin.naturalWidth || !imgMoveOrigin.naturalHeight) {
      return
    }
    var img = document.querySelector('.img-move-item')
    if (!img) {
      return
    }
    var width = Math.min(imgMoveOrigin.naturalWidth, parseInt(document.documentElement.clientWidth * 0.9, 10))
    var height = (width * imgMoveOrigin.naturalHeight) / imgMoveOrigin.naturalWidth
    if (window.innerHeight * 0.95 < height) {
      height = Math.min(imgMoveOrigin.naturalHeight, parseInt(window.innerHeight * 0.95, 10))
      width = (height * imgMoveOrigin.naturalWidth) / imgMoveOrigin.naturalHeight
    }

    img.style.left = (document.documentElement.clientWidth - width) / 2 + 'px'
    img.style.top = (window.innerHeight - height) / 2 + 'px'
    img.style.width = width + 'px'
    img.style.height = height + 'px'
  }

  function restore() {
    if (restoreLock || !imgMoveOrigin) {
      return
    }
    restoreLock = true
    var div = document.querySelector('.img-move-bg')
    var img = document.querySelector('.img-move-item')
    var rect = imgMoveOrigin.getBoundingClientRect()

    if (div) {
      div.style.opacity = 0
    }
    if (img) {
      img.style.opacity = 0
      img.style.left = rect.left + 'px'
      img.style.top = rect.top + 'px'
      img.style.width = rect.width + 'px'
      img.style.height = rect.height + 'px'
    }

    setTimeout(function () {
      restoreLock = false
      if (div && div.parentNode) {
        div.parentNode.removeChild(div)
      }
      if (img && img.parentNode) {
        img.parentNode.removeChild(img)
      }
      imgMoveOrigin = null
    }, 300)
  }

  function imgClickEvent(event) {
    var target = event.target
    if (imgMoveOrigin || !target || !target.naturalWidth || !target.naturalHeight) {
      return
    }
    imgMoveOrigin = target
    var rect = imgMoveOrigin.getBoundingClientRect()

    var div = document.createElement('div')
    div.className = 'img-move-bg'

    var img = document.createElement('img')
    img.className = 'img-move-item'
    img.src = imgMoveOrigin.src
    img.alt = imgMoveOrigin.alt || ''
    img.style.left = rect.left + 'px'
    img.style.top = rect.top + 'px'
    img.style.width = rect.width + 'px'
    img.style.height = rect.height + 'px'

    div.addEventListener('click', restore)
    div.addEventListener('wheel', restore, { passive: true })
    div.addEventListener('touchmove', prevent, { passive: false })

    img.addEventListener('click', restore)
    img.addEventListener('wheel', restore, { passive: true })
    img.addEventListener('touchmove', prevent, { passive: false })
    img.addEventListener('dragstart', prevent)

    document.body.appendChild(div)
    document.body.appendChild(img)

    setTimeout(function () {
      div.style.opacity = 0.5
      img.style.opacity = 1
      toCenter()
    }, 0)
  }
})

// 切换夜间模式
blog.addLoadEvent(function () {
  var $logoBtn = document.querySelector('.header .logo-btn') || document.querySelector('.header .logo')
  if (!$logoBtn) {
    return
  }
  blog.addEvent($logoBtn, 'click', function () {
    blog.setDarkTheme(!blog.darkTheme)
    try {
      sessionStorage.darkTheme = blog.darkTheme
    } catch (e) {}
  })
})
