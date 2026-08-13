# Justified Image Gallery

一个基于 **HTML + CSS + 原生 JavaScript** 实现的响应式 Justified Gallery（两端对齐图片墙）组件。

与纵向 Masonry 不同，本项目的核心规则是：**同一行图片高度一致、宽度根据原始宽高比动态计算，并尽量铺满整行。**

在基础布局之外，项目还包含两个实用但保持轻量的交互：

- 鼠标 Hover 图片时显示标题；
- 点击图片打开 Lightbox 查看原图。

## 技术栈

- HTML5
- CSS3
- Vanilla JavaScript
- ResizeObserver
- MutationObserver
- SVG 占位图片与 SVG 关闭图标

## 核心功能

- 容器最大宽度：`1400px`
- 桌面端目标行高：`220px`
- 图片间距：`12px`
- 图片保持原始宽高比
- 完整行自动拉伸到容器两端
- 最后一行不强制拉满，避免图片被异常放大
- Hover 显示图片标题
- 手机端默认显示标题，避免依赖 Hover
- 点击图片打开原图
- 点击背景、关闭按钮或按 `Esc` 均可关闭大图
- 打开 Lightbox 时锁定页面滚动
- Lightbox 关闭按钮使用独立 SVG 图片
- 响应式行高和间距通过 CSS 变量控制
- 不依赖 jQuery、Bootstrap 或第三方 Gallery / Lightbox 插件

## 文件结构

```text
justified-image-gallery-v1.0.0/
├── index.html
├── README.md
├── css/
│   └── style.css
├── js/
│   ├── justified.js
│   └── lightbox.js
└── images/
    ├── icon-close.svg
    ├── photo-01.svg
    ├── photo-02.svg
    └── ...
```

## HTML 接口

每张图片既是布局项，也是 Lightbox 触发项：

```html
<a
  class="gallery-item"
  data-justified-item
  data-lightbox
  data-title="山野清晨"
  href="images/photo-01.svg"
>
  <img
    src="images/photo-01.svg"
    width="1600"
    height="900"
    alt="山野清晨"
  >
  <span class="gallery-title">山野清晨</span>
</a>
```

当前演示中，`img src` 与 `a href` 使用同一张图片：

```text
页面小图：images/photo-01.svg
弹窗大图：images/photo-01.svg
```

以后使用真实图片时，可以很自然地改成：

```html
<a href="images/photo-01-full.jpg" data-lightbox>
  <img src="images/photo-01-thumb.jpg" width="800" height="533" alt="山野清晨">
</a>
```

`lightbox.js` 始终读取 `href` 作为大图地址，因此不需要修改 JavaScript。

## 为什么建议保留 width / height

建议给 `img` 保留真实的 `width` 与 `height` 属性：

```html
<img src="photo.jpg" width="1600" height="900" alt="">
```

这样 `justified.js` 可以在图片真正加载完成前直接得到宽高比：

```text
aspect ratio = width / height
```

可以减少图片加载时的布局跳动，也方便后期接入 WordPress 媒体库。

## CSS 变量

```css
.gallery {
  --gallery-gap: 12px;
  --gallery-row-height: 220px;
}
```

只修改 CSS 即可调整：

- 图片间距；
- 目标行高；
- 不同响应式断点下的视觉密度。

核心 JavaScript 无需修改。

## Justified 布局原理

JavaScript 按照 DOM 顺序逐张读取图片宽高比，并将图片依次加入当前行。

当当前行按照容器宽度计算出的实际行高小于或接近目标行高时，该行完成排列：

1. 计算当前行所有图片宽高比之和；
2. 扣除图片之间的间距；
3. 计算这一行恰好铺满容器时的统一高度；
4. 根据每张图片宽高比计算实际宽度；
5. 最后一张图片吸收极小的浮点误差，确保完整行准确贴齐容器右侧。

最后一行不会强制铺满，而是最多使用目标行高并保持左对齐。

## Lightbox 设计

Lightbox 与 Justified 布局完全分离：

```text
justified.js
└── 只负责图片排列

lightbox.js
└── 只负责点击查看原图
```

Lightbox 从 HTML 中读取：

- `href`：原图地址；
- `data-title`：标题；
- `img alt`：标题备用值。

关闭图标由 HTML 直接引用：

```html
<img src="images/icon-close.svg" alt="">
```

因此未来部署到 WordPress 或其他目录时，只需要调整 HTML / PHP 中的资源路径，不需要修改 `lightbox.js`。

## WordPress 接入思路

WordPress 只需要输出相同的数据接口。布局 JS 与 Lightbox JS 都不需要加入 WordPress 专用代码。

示意结构：

```php
<div class="gallery" data-justified>
  <?php while (have_posts()) : the_post(); ?>
    <?php
      $thumb_id = get_post_thumbnail_id();
      $full_url = wp_get_attachment_image_url($thumb_id, 'full');
    ?>

    <a
      class="gallery-item"
      data-justified-item
      data-lightbox
      data-title="<?php echo esc_attr(get_the_title()); ?>"
      href="<?php echo esc_url($full_url); ?>"
    >
      <?php echo wp_get_attachment_image($thumb_id, 'large'); ?>
      <span class="gallery-title"><?php the_title(); ?></span>
    </a>
  <?php endwhile; ?>
</div>
```

实际项目中还需要在页面中输出一次 Lightbox 容器，并正确设置 `icon-close.svg` 的主题资源路径。

## 适用场景

- 摄影作品集
- 企业案例图库
- 建筑 / 装修案例
- 产品图库
- 新闻图片墙
- Portfolio
- WordPress Gallery

## 设计边界

本项目重点是 **Justified Layout + 标题 + 原图预览**。

当前版本不加入：

- 上一张 / 下一张；
- 缩放与拖拽；
- 下载按钮；
- 分享功能；
- 分类筛选；
- AJAX 加载。

这样可以让代码长期保持轻量、清晰并容易复用。

## 版本

`v1.0.0`
