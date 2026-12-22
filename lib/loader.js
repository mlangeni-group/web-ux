import $ from 'jquery';
import './css/loader.css';


const DEFAULTS = {
  spinner: '<div class="spinner-border fs-2 text-dark mb-3" role="status"><span class="visually-hidden">Loading...</span></div>',
  progress: '<div class="progress"><div class="progress-bar" style="width:0%"></div></div>',
};

let transitionSpeed = 300;
export function setLoaderTransitionSpeed(ms) { transitionSpeed = ms; }

// ---------- Spinner ----------
export function showSpinner(target = '#global-loader') {
  const $el = $(target);
  if ($el.length) $el.html(DEFAULTS.spinner).stop(true, true).fadeIn(transitionSpeed);
}
export function hideSpinner(target = '#global-loader') {
  const $el = $(target);
  if ($el.length) $el.stop(true, true).fadeOut(transitionSpeed, () => $el.empty());
}

// ---------- Progress ----------
export function showProgress(percent = 0, options = {}) {
  const { target = '#global-progress', height = '4px' } = options;
  let $bar = $(target).find('.progress-bar');
  if (!$bar.length) {
    $(target).html(DEFAULTS.progress).hide();
    $bar = $(target).find('.progress-bar');
    $(target).find('.progress').css('height', height);
    $(target).fadeIn(transitionSpeed);
  }
  if (percent > 0) {
    $bar.css('width', percent + '%').attr('aria-valuenow', percent).removeClass('progress-bar-animated');
  } else {
    $bar.css('width', '100%').addClass('progress-bar-animated');
  }
}
export function hideProgress(target = '#global-progress') {
  $(target).fadeOut(transitionSpeed);
}

// ---------- Page Overlay ----------
export function showPageLoader(options = {}) {
  if ($('#page-loader').length) return;

  const {
    html,
    type = 'spinner',
    style = {},
    className = '',
    container = 'body',
    showImmediately = true,
    fadeInDelay = 300,
    variant = 'primary',
    loadingClassName = ''
  } = options;

  let content = html || getPresetLoader(type, { variant: variant, className: loadingClassName });
  const $overlay = $(`<div id="page-loader" class="webux-page-loader position-fixed top-0 start-0 w-100 h-100 d-flex justify-content-center align-items-center ${className}"></div>`);
  if (Object.keys(style).length) $overlay.css(style);
  $overlay.append(content);
  $(container).append($overlay);
  if (showImmediately) $overlay.hide().stop(true, true).fadeIn(fadeInDelay);
}

export function hidePageLoader(options = {}) {
  const { fadeOutDelay = 300 } = options;
  $('#page-loader').stop(true, true).fadeOut(fadeOutDelay, () => $(this).remove());
}

// ---------- Button Loading ----------
export function loadingButton(selector, options = {}) {
  const { loading = true, text = 'Loading...' } = typeof options === 'boolean'
    ? { loading: options }
    : options;
  const $btn = $(selector);
  if (loading) {
    $btn.each(function () {
      const $button = $(this);
      if (!$button.data('webux-loading-state')) {
        $button.data('webux-loading-state', {
          html: $button.html(),
          disabled: $button.prop('disabled'),
          ariaBusy: $button.attr('aria-busy'),
        });
      }

      const $spinner = $('<span>', {
        class: 'spinner-border spinner-border-sm',
        role: 'status',
        'aria-hidden': 'true',
      });
      const $text = $('<span>').text($button.data('loading-text') || text);
      $button.empty().append($spinner, ' ', $text)
        .prop('disabled', true)
        .attr('aria-busy', 'true')
        .addClass('webux-btn-loading');
    });
  } else {
    $btn.each(function () {
      const $button = $(this);
      const state = $button.data('webux-loading-state');
      if (state) {
        $button.html(state.html).prop('disabled', state.disabled);
        if (state.ariaBusy === undefined) $button.removeAttr('aria-busy');
        else $button.attr('aria-busy', state.ariaBusy);
        $button.removeData('webux-loading-state');
      } else {
        $button.prop('disabled', false).removeAttr('aria-busy');
      }
      $button.removeClass('webux-btn-loading');
    });
  }
}

// ---------- Skeleton Screens ----------
export function showSkeleton(container, { rows = 3, animation = 'glow' } = {}) {
  const requestedRows = Number(rows);
  const rowCount = Number.isFinite(requestedRows)
    ? Math.max(1, Math.floor(requestedRows))
    : 3;
  const animationClass = /^[a-zA-Z0-9_-]+$/.test(animation) ? `placeholder-${animation}` : '';
  const widths = [100, 84, 66, 92, 76, 58];
  const $targets = $(container);

  if (!$targets.length) return;

  $targets.each(function () {
    const $target = $(this);
    const width = $target.width();
    const height = $target.height();
    const $skeleton = $('<div>', { class: 'webux-skeleton', 'aria-hidden': 'true' })
      .css('--webux-skeleton-rows', rowCount);

    if (animationClass) $skeleton.addClass(animationClass);
    if (width > 0) $skeleton.css({ width: `${width}px`, maxWidth: '100%' });
    if (height > 0) $skeleton.css('minHeight', `${height}px`);
    else $skeleton.css('minHeight', `${rowCount * 24}px`);

    for (let i = 0; i < rowCount; i++) {
      const $line = $('<span>', { class: 'webux-skeleton__line placeholder' })
        .css('width', `${widths[i % widths.length]}%`);
      $skeleton.append($line);
    }

    $target.attr('aria-busy', 'true').empty().append($skeleton);
  });
}
export function hideSkeleton(container) {
  $(container).attr('aria-busy', 'false').empty();
}

// ---------- Preset Loaders ----------
function getPresetLoader(type, options = {}) {
  const { variant = 'primary', className = '' } = options;

  const presets = {
    spinner: `<div class="spinner-border text-${variant} ${className}" role="status"><span class="visually-hidden">Loading...</span></div>`,
    dots: `
      <div class="d-flex gap-2">
        <div class="spinner-grow spinner-grow-sm text-${variant} ${className}" role="status"></div>
        <div class="spinner-grow spinner-grow-sm text-${variant} ${className}" role="status"></div>
        <div class="spinner-grow spinner-grow-sm text-${variant} ${className}" role="status"></div>
      </div>`,
    pulse: `
      <div class="d-flex gap-1" role="status">
        <span class="visually-hidden">Loading...</span>
        <div class="rounded-circle bg-${variant} ${className} webux-loader-pulse-dot"></div>
        <div class="rounded-circle bg-${variant} ${className} webux-loader-pulse-dot"></div>
        <div class="rounded-circle bg-${variant} ${className} webux-loader-pulse-dot"></div>
      </div>`,
    bounce: `
      <div class="d-flex align-items-center gap-2" role="status">
        <span class="visually-hidden">Loading...</span>
        <span class="rounded-circle bg-${variant} ${className} webux-loader-bounce-dot"></span>
        <span class="rounded-circle bg-${variant} ${className} webux-loader-bounce-dot"></span>
        <span class="rounded-circle bg-${variant} ${className} webux-loader-bounce-dot"></span>
      </div>`,
    bars: `
      <div class="d-flex align-items-center gap-1" role="status">
        <span class="visually-hidden">Loading...</span>
        <span class="bg-${variant} ${className} rounded-pill webux-loader-bar"></span>
        <span class="bg-${variant} ${className} rounded-pill webux-loader-bar"></span>
        <span class="bg-${variant} ${className} rounded-pill webux-loader-bar"></span>
        <span class="bg-${variant} ${className} rounded-pill webux-loader-bar"></span>
        <span class="bg-${variant} ${className} rounded-pill webux-loader-bar"></span>
      </div>`,
    ring: `
      <div class="rounded-circle ${className} webux-loader-ring" role="status">
        <span class="visually-hidden">Loading...</span>
      </div>`,
    progress: `
      <div class="progress ${className} webux-loader-progress-track" role="status" aria-label="Loading">
        <div class="progress-bar bg-${variant}"></div>
      </div>`,
    text: '<div class="fs-4 fw-light text-dark">Loading…</div>',
    pulseRings: `
      <div class="webux-loader-pulse-rings ${className}" role="status">
        <span class="visually-hidden">Loading...</span>
        <div class="webux-loader-pulse-ring"></div>
        <div class="webux-loader-pulse-ring"></div>
        <div class="webux-loader-pulse-ring"></div>
      </div>`,
    orbit: `
      <div class="webux-loader-orbit ${className}" role="status">
        <span class="visually-hidden">Loading...</span>
        <div class="webux-loader-orbit-dot"></div>
        <div class="webux-loader-orbit-dot"></div>
        <div class="webux-loader-orbit-dot"></div>
        <div class="webux-loader-orbit-dot"></div>
      </div>`,
    squareMorph: `
      <div class="webux-loader-square-morph ${className}" role="status">
        <span class="visually-hidden">Loading...</span>
        <div class="webux-loader-morph"></div>
      </div>`,
    liquidFill: `
      <div class="webux-loader-liquid ${className}" role="status">
        <span class="visually-hidden">Loading...</span>
        <div class="webux-loader-liquid-fill bg-${variant}"></div>
      </div>`,
    infinityTrail: `
      <div class="webux-loader-infinity ${className}" role="status">
        <span class="visually-hidden">Loading...</span>
        <div class="webux-loader-infinity-dot text-${variant}"></div>
      </div>`,
    flippingSquare: `
      <div class="webux-loader-flip-square ${className}" role="status">
        <span class="visually-hidden">Loading...</span>
        <div class="webux-loader-flip-face bg-${variant}"></div>
        <div class="webux-loader-flip-face bg-${variant} webux-loader-flip-face--back"></div>
      </div>`,
    gradientRing: `
      <div class="webux-loader-gradient-ring ${className}" role="status">
        <span class="visually-hidden">Loading...</span>
      </div>`,
    spokeSpinner: `
      <div class="webux-loader-spokes ${className}" role="status">
        <span class="visually-hidden">Loading...</span>
        <div class="webux-loader-spoke text-${variant}"></div>
        <div class="webux-loader-spoke text-${variant}"></div>
        <div class="webux-loader-spoke text-${variant}"></div>
        <div class="webux-loader-spoke text-${variant}"></div>
        <div class="webux-loader-spoke text-${variant}"></div>
        <div class="webux-loader-spoke text-${variant}"></div>
        <div class="webux-loader-spoke text-${variant}"></div>
        <div class="webux-loader-spoke text-${variant}"></div>
      </div>`,
    chasingSquare: `
      <div class="webux-loader-chasing ${className}" role="status">
        <span class="visually-hidden">Loading...</span>
        <div class="webux-loader-chase-box bg-${variant}"></div>
        <div class="webux-loader-chase-box bg-${variant}"></div>
        <div class="webux-loader-chase-box bg-${variant}"></div>
        <div class="webux-loader-chase-box bg-${variant}"></div>
      </div>`,
    textShimmer: `
      <div class="webux-loader-text-shimmer ${className}" role="status">
        <span class="visually-hidden">Loading...</span>
        <span class="webux-loader-shimmer-text">Loading…</span>
      </div>`,
    batteryCharge: `
      <div class="webux-loader-battery ${className}" role="status">
        <span class="visually-hidden">Loading...</span>
        <div class="webux-loader-battery-outline">
          <div class="webux-loader-battery-tip"></div>
          <div class="webux-loader-battery-level bg-${variant}"></div>
        </div>
      </div>`,
    circularProgress: `
      <div class="webux-loader-circular-progress ${className}" role="status">
        <span class="visually-hidden">Loading...</span>
        <div class="webux-loader-circle-bg text-${variant}"></div>
        <div class="webux-loader-circle-fill text-${variant}"></div>
      </div>`,
    dots: `
      <div class="webux-loader-dots ${className}" role="status">
        <span class="visually-hidden">Loading...</span>
        <div class="webux-loader-dot text-${variant}"></div>
        <div class="webux-loader-dot text-${variant}"></div>
        <div class="webux-loader-dot text-${variant}"></div>
      </div>`,
    expanding: `
      <div class="webux-loader-expanding ${className}" role="status">
        <span class="visually-hidden">Loading...</span>
        <div class="webux-loader-expanding-ring text-${variant}"></div>
        <div class="webux-loader-expanding-ring text-${variant}"></div>
        <div class="webux-loader-expanding-ring text-${variant}"></div>
      </div>`,
    ripples: `
      <div class="webux-loader-ripples ${className}" role="status">
        <span class="visually-hidden">Loading...</span>
        <div class="webux-loader-ripple text-${variant}"></div>
        <div class="webux-loader-ripple text-${variant}"></div>
        <div class="webux-loader-ripple text-${variant}"></div>
      </div>`,
    dualRing: `
      <div class="webux-loader-dual-ring ${className} text-${variant}" role="status">
        <span class="visually-hidden">Loading...</span>
      </div>`,
    typingDots: `
      <div class="webux-loader-typing-dots ${className}" role="status">
        <span class="visually-hidden">Loading...</span>
        <div class="webux-loader-typing-dot text-${variant}"></div>
        <div class="webux-loader-typing-dot text-${variant}"></div>
        <div class="webux-loader-typing-dot text-${variant}"></div>
      </div>`,
    heartbeat: `
      <div class="webux-loader-heartbeat ${className} text-${variant}" role="status">
        <span class="visually-hidden">Loading...</span>
        <div class="webux-loader-heart"></div>
      </div>`,
    scanner: `
      <div class="webux-loader-scanner ${className} text-${variant}" role="status">
        <span class="visually-hidden">Loading...</span>
        <div class="webux-loader-scanner-line"></div>
      </div>`,
    circleDash: `
      <div class="webux-loader-circle-dash ${className} text-${variant}" role="status">
        <span class="visually-hidden">Loading...</span>
        <div class="webux-loader-dash-ring"></div>
      </div>`,
    loadingBar: `
      <div class="webux-loader-loading-bar ${className}" role="status" aria-label="Loading">
        <span class="visually-hidden">Loading...</span>
        <div class="webux-loader-bar-fill text-${variant}"></div>
      </div>`,
    spiral: `
      <div class="webux-loader-spiral ${className} text-${variant}" role="status">
        <span class="visually-hidden">Loading...</span>
      </div>`,
    waveBars: `
      <div class="webux-loader-wave-bars ${className}" role="status">
        <span class="visually-hidden">Loading...</span>
        <div class="webux-loader-wave-bar text-${variant}"></div>
        <div class="webux-loader-wave-bar text-${variant}"></div>
        <div class="webux-loader-wave-bar text-${variant}"></div>
        <div class="webux-loader-wave-bar text-${variant}"></div>
        <div class="webux-loader-wave-bar text-${variant}"></div>
      </div>`,
    pinwheel: `
      <div class="webux-loader-pinwheel ${className} text-${variant}" role="status">
        <span class="visually-hidden">Loading...</span>
        <div class="webux-loader-pinwheel-blade"></div>
        <div class="webux-loader-pinwheel-blade"></div>
        <div class="webux-loader-pinwheel-blade"></div>
        <div class="webux-loader-pinwheel-blade"></div>
        <div class="webux-loader-pinwheel-blade"></div>
        <div class="webux-loader-pinwheel-blade"></div>
      </div>`,
  };
  return presets[type] || presets.spinner;
}