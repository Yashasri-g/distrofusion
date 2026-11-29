import { jsx, Fragment, jsxs } from "react/jsx-runtime";
import { renderToString } from "react-dom/server";
import { StaticRouter } from "react-router-dom/server.mjs";
import { Link, useLocation, NavLink, Routes, Route } from "react-router-dom";
import * as React from "react";
import { createContext, useRef, useId, useContext, useInsertionEffect, useCallback, useMemo, useEffect, Children, isValidElement, useLayoutEffect, useState, forwardRef, Fragment as Fragment$1, createElement } from "react";
const LayoutGroupContext = createContext({});
function useConstant(init) {
  const ref = useRef(null);
  if (ref.current === null) {
    ref.current = init();
  }
  return ref.current;
}
const PresenceContext = createContext(null);
const MotionConfigContext = createContext({
  transformPagePoint: (p) => p,
  isStatic: false,
  reducedMotion: "never"
});
class PopChildMeasure extends React.Component {
  getSnapshotBeforeUpdate(prevProps) {
    const element = this.props.childRef.current;
    if (element && prevProps.isPresent && !this.props.isPresent) {
      const size = this.props.sizeRef.current;
      size.height = element.offsetHeight || 0;
      size.width = element.offsetWidth || 0;
      size.top = element.offsetTop;
      size.left = element.offsetLeft;
    }
    return null;
  }
  /**
   * Required with getSnapshotBeforeUpdate to stop React complaining.
   */
  componentDidUpdate() {
  }
  render() {
    return this.props.children;
  }
}
function PopChild({ children, isPresent }) {
  const id2 = useId();
  const ref = useRef(null);
  const size = useRef({
    width: 0,
    height: 0,
    top: 0,
    left: 0
  });
  const { nonce } = useContext(MotionConfigContext);
  useInsertionEffect(() => {
    const { width, height, top, left } = size.current;
    if (isPresent || !ref.current || !width || !height)
      return;
    ref.current.dataset.motionPopId = id2;
    const style = document.createElement("style");
    if (nonce)
      style.nonce = nonce;
    document.head.appendChild(style);
    if (style.sheet) {
      style.sheet.insertRule(`
          [data-motion-pop-id="${id2}"] {
            position: absolute !important;
            width: ${width}px !important;
            height: ${height}px !important;
            top: ${top}px !important;
            left: ${left}px !important;
          }
        `);
    }
    return () => {
      document.head.removeChild(style);
    };
  }, [isPresent]);
  return jsx(PopChildMeasure, { isPresent, childRef: ref, sizeRef: size, children: React.cloneElement(children, { ref }) });
}
const PresenceChild = ({ children, initial: initial2, isPresent, onExitComplete, custom, presenceAffectsLayout, mode }) => {
  const presenceChildren = useConstant(newChildrenMap);
  const id2 = useId();
  const memoizedOnExitComplete = useCallback((childId) => {
    presenceChildren.set(childId, true);
    for (const isComplete of presenceChildren.values()) {
      if (!isComplete)
        return;
    }
    onExitComplete && onExitComplete();
  }, [presenceChildren, onExitComplete]);
  const context = useMemo(
    () => ({
      id: id2,
      initial: initial2,
      isPresent,
      custom,
      onExitComplete: memoizedOnExitComplete,
      register: (childId) => {
        presenceChildren.set(childId, false);
        return () => presenceChildren.delete(childId);
      }
    }),
    /**
     * If the presence of a child affects the layout of the components around it,
     * we want to make a new context value to ensure they get re-rendered
     * so they can detect that layout change.
     */
    presenceAffectsLayout ? [Math.random(), memoizedOnExitComplete] : [isPresent, memoizedOnExitComplete]
  );
  useMemo(() => {
    presenceChildren.forEach((_, key) => presenceChildren.set(key, false));
  }, [isPresent]);
  React.useEffect(() => {
    !isPresent && !presenceChildren.size && onExitComplete && onExitComplete();
  }, [isPresent]);
  if (mode === "popLayout") {
    children = jsx(PopChild, { isPresent, children });
  }
  return jsx(PresenceContext.Provider, { value: context, children });
};
function newChildrenMap() {
  return /* @__PURE__ */ new Map();
}
function usePresence(subscribe = true) {
  const context = useContext(PresenceContext);
  if (context === null)
    return [true, null];
  const { isPresent, onExitComplete, register } = context;
  const id2 = useId();
  useEffect(() => {
    if (subscribe)
      register(id2);
  }, [subscribe]);
  const safeToRemove = useCallback(() => subscribe && onExitComplete && onExitComplete(id2), [id2, onExitComplete, subscribe]);
  return !isPresent && onExitComplete ? [false, safeToRemove] : [true];
}
const getChildKey = (child) => child.key || "";
function onlyElements(children) {
  const filtered = [];
  Children.forEach(children, (child) => {
    if (isValidElement(child))
      filtered.push(child);
  });
  return filtered;
}
const isBrowser = typeof window !== "undefined";
const useIsomorphicLayoutEffect = isBrowser ? useLayoutEffect : useEffect;
const AnimatePresence = ({ children, custom, initial: initial2 = true, onExitComplete, presenceAffectsLayout = true, mode = "sync", propagate = false }) => {
  const [isParentPresent, safeToRemove] = usePresence(propagate);
  const presentChildren = useMemo(() => onlyElements(children), [children]);
  const presentKeys = propagate && !isParentPresent ? [] : presentChildren.map(getChildKey);
  const isInitialRender = useRef(true);
  const pendingPresentChildren = useRef(presentChildren);
  const exitComplete = useConstant(() => /* @__PURE__ */ new Map());
  const [diffedChildren, setDiffedChildren] = useState(presentChildren);
  const [renderedChildren, setRenderedChildren] = useState(presentChildren);
  useIsomorphicLayoutEffect(() => {
    isInitialRender.current = false;
    pendingPresentChildren.current = presentChildren;
    for (let i2 = 0; i2 < renderedChildren.length; i2++) {
      const key = getChildKey(renderedChildren[i2]);
      if (!presentKeys.includes(key)) {
        if (exitComplete.get(key) !== true) {
          exitComplete.set(key, false);
        }
      } else {
        exitComplete.delete(key);
      }
    }
  }, [renderedChildren, presentKeys.length, presentKeys.join("-")]);
  const exitingChildren = [];
  if (presentChildren !== diffedChildren) {
    let nextChildren = [...presentChildren];
    for (let i2 = 0; i2 < renderedChildren.length; i2++) {
      const child = renderedChildren[i2];
      const key = getChildKey(child);
      if (!presentKeys.includes(key)) {
        nextChildren.splice(i2, 0, child);
        exitingChildren.push(child);
      }
    }
    if (mode === "wait" && exitingChildren.length) {
      nextChildren = exitingChildren;
    }
    setRenderedChildren(onlyElements(nextChildren));
    setDiffedChildren(presentChildren);
    return;
  }
  if (process.env.NODE_ENV !== "production" && mode === "wait" && renderedChildren.length > 1) {
    console.warn(`You're attempting to animate multiple children within AnimatePresence, but its mode is set to "wait". This will lead to odd visual behaviour.`);
  }
  const { forceRender } = useContext(LayoutGroupContext);
  return jsx(Fragment, { children: renderedChildren.map((child) => {
    const key = getChildKey(child);
    const isPresent = propagate && !isParentPresent ? false : presentChildren === renderedChildren || presentKeys.includes(key);
    const onExit = () => {
      if (exitComplete.has(key)) {
        exitComplete.set(key, true);
      } else {
        return;
      }
      let isEveryExitComplete = true;
      exitComplete.forEach((isExitComplete) => {
        if (!isExitComplete)
          isEveryExitComplete = false;
      });
      if (isEveryExitComplete) {
        forceRender === null || forceRender === void 0 ? void 0 : forceRender();
        setRenderedChildren(pendingPresentChildren.current);
        propagate && (safeToRemove === null || safeToRemove === void 0 ? void 0 : safeToRemove());
        onExitComplete && onExitComplete();
      }
    };
    return jsx(PresenceChild, { isPresent, initial: !isInitialRender.current || initial2 ? void 0 : false, custom: isPresent ? void 0 : custom, presenceAffectsLayout, mode, onExitComplete: isPresent ? void 0 : onExit, children: child }, key);
  }) });
};
const noop = /* @__NO_SIDE_EFFECTS__ */ (any) => any;
let warning = noop;
let invariant = noop;
if (process.env.NODE_ENV !== "production") {
  warning = (check, message) => {
    if (!check && typeof console !== "undefined") {
      console.warn(message);
    }
  };
  invariant = (check, message) => {
    if (!check) {
      throw new Error(message);
    }
  };
}
const MotionGlobalConfig = {
  useManualTiming: false
};
function createRenderStep(runNextFrame) {
  let thisFrame = /* @__PURE__ */ new Set();
  let nextFrame = /* @__PURE__ */ new Set();
  let isProcessing = false;
  let flushNextFrame = false;
  const toKeepAlive = /* @__PURE__ */ new WeakSet();
  let latestFrameData = {
    delta: 0,
    timestamp: 0,
    isProcessing: false
  };
  function triggerCallback(callback) {
    if (toKeepAlive.has(callback)) {
      step.schedule(callback);
      runNextFrame();
    }
    callback(latestFrameData);
  }
  const step = {
    /**
     * Schedule a process to run on the next frame.
     */
    schedule: (callback, keepAlive = false, immediate = false) => {
      const addToCurrentFrame = immediate && isProcessing;
      const queue = addToCurrentFrame ? thisFrame : nextFrame;
      if (keepAlive)
        toKeepAlive.add(callback);
      if (!queue.has(callback))
        queue.add(callback);
      return callback;
    },
    /**
     * Cancel the provided callback from running on the next frame.
     */
    cancel: (callback) => {
      nextFrame.delete(callback);
      toKeepAlive.delete(callback);
    },
    /**
     * Execute all schedule callbacks.
     */
    process: (frameData2) => {
      latestFrameData = frameData2;
      if (isProcessing) {
        flushNextFrame = true;
        return;
      }
      isProcessing = true;
      [thisFrame, nextFrame] = [nextFrame, thisFrame];
      thisFrame.forEach(triggerCallback);
      thisFrame.clear();
      isProcessing = false;
      if (flushNextFrame) {
        flushNextFrame = false;
        step.process(frameData2);
      }
    }
  };
  return step;
}
const stepsOrder = [
  "read",
  // Read
  "resolveKeyframes",
  // Write/Read/Write/Read
  "update",
  // Compute
  "preRender",
  // Compute
  "render",
  // Write
  "postRender"
  // Compute
];
const maxElapsed$1 = 40;
function createRenderBatcher(scheduleNextBatch, allowKeepAlive) {
  let runNextFrame = false;
  let useDefaultElapsed = true;
  const state = {
    delta: 0,
    timestamp: 0,
    isProcessing: false
  };
  const flagRunNextFrame = () => runNextFrame = true;
  const steps = stepsOrder.reduce((acc, key) => {
    acc[key] = createRenderStep(flagRunNextFrame);
    return acc;
  }, {});
  const { read, resolveKeyframes, update, preRender, render: render2, postRender } = steps;
  const processBatch = () => {
    const timestamp = performance.now();
    runNextFrame = false;
    state.delta = useDefaultElapsed ? 1e3 / 60 : Math.max(Math.min(timestamp - state.timestamp, maxElapsed$1), 1);
    state.timestamp = timestamp;
    state.isProcessing = true;
    read.process(state);
    resolveKeyframes.process(state);
    update.process(state);
    preRender.process(state);
    render2.process(state);
    postRender.process(state);
    state.isProcessing = false;
    if (runNextFrame && allowKeepAlive) {
      useDefaultElapsed = false;
      scheduleNextBatch(processBatch);
    }
  };
  const wake = () => {
    runNextFrame = true;
    useDefaultElapsed = true;
    if (!state.isProcessing) {
      scheduleNextBatch(processBatch);
    }
  };
  const schedule = stepsOrder.reduce((acc, key) => {
    const step = steps[key];
    acc[key] = (process2, keepAlive = false, immediate = false) => {
      if (!runNextFrame)
        wake();
      return step.schedule(process2, keepAlive, immediate);
    };
    return acc;
  }, {});
  const cancel = (process2) => {
    for (let i2 = 0; i2 < stepsOrder.length; i2++) {
      steps[stepsOrder[i2]].cancel(process2);
    }
  };
  return { schedule, cancel, state, steps };
}
const { schedule: frame, cancel: cancelFrame, state: frameData } = createRenderBatcher(typeof requestAnimationFrame !== "undefined" ? requestAnimationFrame : noop, true);
const LazyContext = createContext({ strict: false });
const featureProps = {
  animation: [
    "animate",
    "variants",
    "whileHover",
    "whileTap",
    "exit",
    "whileInView",
    "whileFocus",
    "whileDrag"
  ],
  exit: ["exit"],
  drag: ["drag", "dragControls"],
  focus: ["whileFocus"],
  hover: ["whileHover", "onHoverStart", "onHoverEnd"],
  tap: ["whileTap", "onTap", "onTapStart", "onTapCancel"],
  pan: ["onPan", "onPanStart", "onPanSessionStart", "onPanEnd"],
  inView: ["whileInView", "onViewportEnter", "onViewportLeave"],
  layout: ["layout", "layoutId"]
};
const featureDefinitions = {};
for (const key in featureProps) {
  featureDefinitions[key] = {
    isEnabled: (props) => featureProps[key].some((name) => !!props[name])
  };
}
function loadFeatures(features) {
  for (const key in features) {
    featureDefinitions[key] = {
      ...featureDefinitions[key],
      ...features[key]
    };
  }
}
function LazyMotion({ children, features, strict = false }) {
  const [, setIsLoaded] = useState(!isLazyBundle(features));
  const loadedRenderer = useRef(void 0);
  if (!isLazyBundle(features)) {
    const { renderer, ...loadedFeatures } = features;
    loadedRenderer.current = renderer;
    loadFeatures(loadedFeatures);
  }
  useEffect(() => {
    if (isLazyBundle(features)) {
      features().then(({ renderer, ...loadedFeatures }) => {
        loadFeatures(loadedFeatures);
        loadedRenderer.current = renderer;
        setIsLoaded(true);
      });
    }
  }, []);
  return jsx(LazyContext.Provider, { value: { renderer: loadedRenderer.current, strict }, children });
}
function isLazyBundle(features) {
  return typeof features === "function";
}
const validMotionProps = /* @__PURE__ */ new Set([
  "animate",
  "exit",
  "variants",
  "initial",
  "style",
  "values",
  "variants",
  "transition",
  "transformTemplate",
  "custom",
  "inherit",
  "onBeforeLayoutMeasure",
  "onAnimationStart",
  "onAnimationComplete",
  "onUpdate",
  "onDragStart",
  "onDrag",
  "onDragEnd",
  "onMeasureDragConstraints",
  "onDirectionLock",
  "onDragTransitionEnd",
  "_dragX",
  "_dragY",
  "onHoverStart",
  "onHoverEnd",
  "onViewportEnter",
  "onViewportLeave",
  "globalTapTarget",
  "ignoreStrict",
  "viewport"
]);
function isValidMotionProp(key) {
  return key.startsWith("while") || key.startsWith("drag") && key !== "draggable" || key.startsWith("layout") || key.startsWith("onTap") || key.startsWith("onPan") || key.startsWith("onLayout") || validMotionProps.has(key);
}
let shouldForward = (key) => !isValidMotionProp(key);
function loadExternalIsValidProp(isValidProp) {
  if (!isValidProp)
    return;
  shouldForward = (key) => key.startsWith("on") ? !isValidMotionProp(key) : isValidProp(key);
}
try {
  loadExternalIsValidProp(require("@emotion/is-prop-valid").default);
} catch (_a) {
}
function filterProps(props, isDom, forwardMotionProps) {
  const filteredProps = {};
  for (const key in props) {
    if (key === "values" && typeof props.values === "object")
      continue;
    if (shouldForward(key) || forwardMotionProps === true && isValidMotionProp(key) || !isDom && !isValidMotionProp(key) || // If trying to use native HTML drag events, forward drag listeners
    props["draggable"] && key.startsWith("onDrag")) {
      filteredProps[key] = props[key];
    }
  }
  return filteredProps;
}
function MotionConfig({ children, isValidProp, ...config }) {
  isValidProp && loadExternalIsValidProp(isValidProp);
  config = { ...useContext(MotionConfigContext), ...config };
  config.isStatic = useConstant(() => config.isStatic);
  const context = useMemo(() => config, [
    JSON.stringify(config.transition),
    config.transformPagePoint,
    config.reducedMotion
  ]);
  return jsx(MotionConfigContext.Provider, { value: context, children });
}
const warned = /* @__PURE__ */ new Set();
function warnOnce(condition, message, element) {
  if (condition || warned.has(message))
    return;
  console.warn(message);
  warned.add(message);
}
function createDOMMotionComponentProxy(componentFactory) {
  if (typeof Proxy === "undefined") {
    return componentFactory;
  }
  const componentCache = /* @__PURE__ */ new Map();
  const deprecatedFactoryFunction = (...args) => {
    if (process.env.NODE_ENV !== "production") {
      warnOnce(false, "motion() is deprecated. Use motion.create() instead.");
    }
    return componentFactory(...args);
  };
  return new Proxy(deprecatedFactoryFunction, {
    /**
     * Called when `motion` is referenced with a prop: `motion.div`, `motion.input` etc.
     * The prop name is passed through as `key` and we can use that to generate a `motion`
     * DOM component with that name.
     */
    get: (_target, key) => {
      if (key === "create")
        return componentFactory;
      if (!componentCache.has(key)) {
        componentCache.set(key, componentFactory(key));
      }
      return componentCache.get(key);
    }
  });
}
const MotionContext = createContext({});
function isVariantLabel(v) {
  return typeof v === "string" || Array.isArray(v);
}
function isAnimationControls(v) {
  return v !== null && typeof v === "object" && typeof v.start === "function";
}
const variantPriorityOrder = [
  "animate",
  "whileInView",
  "whileFocus",
  "whileHover",
  "whileTap",
  "whileDrag",
  "exit"
];
const variantProps = ["initial", ...variantPriorityOrder];
function isControllingVariants(props) {
  return isAnimationControls(props.animate) || variantProps.some((name) => isVariantLabel(props[name]));
}
function isVariantNode(props) {
  return Boolean(isControllingVariants(props) || props.variants);
}
function getCurrentTreeVariants(props, context) {
  if (isControllingVariants(props)) {
    const { initial: initial2, animate } = props;
    return {
      initial: initial2 === false || isVariantLabel(initial2) ? initial2 : void 0,
      animate: isVariantLabel(animate) ? animate : void 0
    };
  }
  return props.inherit !== false ? context : {};
}
function useCreateMotionContext(props) {
  const { initial: initial2, animate } = getCurrentTreeVariants(props, useContext(MotionContext));
  return useMemo(() => ({ initial: initial2, animate }), [variantLabelsAsDependency(initial2), variantLabelsAsDependency(animate)]);
}
function variantLabelsAsDependency(prop) {
  return Array.isArray(prop) ? prop.join(" ") : prop;
}
const motionComponentSymbol = Symbol.for("motionComponentSymbol");
function isRefObject(ref) {
  return ref && typeof ref === "object" && Object.prototype.hasOwnProperty.call(ref, "current");
}
function useMotionRef(visualState, visualElement, externalRef) {
  return useCallback(
    (instance) => {
      if (instance) {
        visualState.onMount && visualState.onMount(instance);
      }
      if (visualElement) {
        if (instance) {
          visualElement.mount(instance);
        } else {
          visualElement.unmount();
        }
      }
      if (externalRef) {
        if (typeof externalRef === "function") {
          externalRef(instance);
        } else if (isRefObject(externalRef)) {
          externalRef.current = instance;
        }
      }
    },
    /**
     * Only pass a new ref callback to React if we've received a visual element
     * factory. Otherwise we'll be mounting/remounting every time externalRef
     * or other dependencies change.
     */
    [visualElement]
  );
}
const camelToDash = (str) => str.replace(/([a-z])([A-Z])/gu, "$1-$2").toLowerCase();
const optimizedAppearDataId = "framerAppearId";
const optimizedAppearDataAttribute = "data-" + camelToDash(optimizedAppearDataId);
const { schedule: microtask } = createRenderBatcher(queueMicrotask, false);
const SwitchLayoutGroupContext = createContext({});
function useVisualElement(Component, visualState, props, createVisualElement, ProjectionNodeConstructor) {
  var _a, _b;
  const { visualElement: parent } = useContext(MotionContext);
  const lazyContext = useContext(LazyContext);
  const presenceContext = useContext(PresenceContext);
  const reducedMotionConfig = useContext(MotionConfigContext).reducedMotion;
  const visualElementRef = useRef(null);
  createVisualElement = createVisualElement || lazyContext.renderer;
  if (!visualElementRef.current && createVisualElement) {
    visualElementRef.current = createVisualElement(Component, {
      visualState,
      parent,
      props,
      presenceContext,
      blockInitialAnimation: presenceContext ? presenceContext.initial === false : false,
      reducedMotionConfig
    });
  }
  const visualElement = visualElementRef.current;
  const initialLayoutGroupConfig = useContext(SwitchLayoutGroupContext);
  if (visualElement && !visualElement.projection && ProjectionNodeConstructor && (visualElement.type === "html" || visualElement.type === "svg")) {
    createProjectionNode(visualElementRef.current, props, ProjectionNodeConstructor, initialLayoutGroupConfig);
  }
  const isMounted = useRef(false);
  useInsertionEffect(() => {
    if (visualElement && isMounted.current) {
      visualElement.update(props, presenceContext);
    }
  });
  const optimisedAppearId = props[optimizedAppearDataAttribute];
  const wantsHandoff = useRef(Boolean(optimisedAppearId) && !((_a = window.MotionHandoffIsComplete) === null || _a === void 0 ? void 0 : _a.call(window, optimisedAppearId)) && ((_b = window.MotionHasOptimisedAnimation) === null || _b === void 0 ? void 0 : _b.call(window, optimisedAppearId)));
  useIsomorphicLayoutEffect(() => {
    if (!visualElement)
      return;
    isMounted.current = true;
    window.MotionIsMounted = true;
    visualElement.updateFeatures();
    microtask.render(visualElement.render);
    if (wantsHandoff.current && visualElement.animationState) {
      visualElement.animationState.animateChanges();
    }
  });
  useEffect(() => {
    if (!visualElement)
      return;
    if (!wantsHandoff.current && visualElement.animationState) {
      visualElement.animationState.animateChanges();
    }
    if (wantsHandoff.current) {
      queueMicrotask(() => {
        var _a2;
        (_a2 = window.MotionHandoffMarkAsComplete) === null || _a2 === void 0 ? void 0 : _a2.call(window, optimisedAppearId);
      });
      wantsHandoff.current = false;
    }
  });
  return visualElement;
}
function createProjectionNode(visualElement, props, ProjectionNodeConstructor, initialPromotionConfig) {
  const { layoutId, layout, drag, dragConstraints, layoutScroll, layoutRoot } = props;
  visualElement.projection = new ProjectionNodeConstructor(visualElement.latestValues, props["data-framer-portal-id"] ? void 0 : getClosestProjectingNode(visualElement.parent));
  visualElement.projection.setOptions({
    layoutId,
    layout,
    alwaysMeasureLayout: Boolean(drag) || dragConstraints && isRefObject(dragConstraints),
    visualElement,
    /**
     * TODO: Update options in an effect. This could be tricky as it'll be too late
     * to update by the time layout animations run.
     * We also need to fix this safeToRemove by linking it up to the one returned by usePresence,
     * ensuring it gets called if there's no potential layout animations.
     *
     */
    animationType: typeof layout === "string" ? layout : "both",
    initialPromotionConfig,
    layoutScroll,
    layoutRoot
  });
}
function getClosestProjectingNode(visualElement) {
  if (!visualElement)
    return void 0;
  return visualElement.options.allowProjection !== false ? visualElement.projection : getClosestProjectingNode(visualElement.parent);
}
function createRendererMotionComponent({ preloadedFeatures, createVisualElement, useRender, useVisualState, Component }) {
  var _a, _b;
  function MotionComponent(props, externalRef) {
    let MeasureLayout;
    const configAndProps = {
      ...useContext(MotionConfigContext),
      ...props,
      layoutId: useLayoutId(props)
    };
    const { isStatic } = configAndProps;
    const context = useCreateMotionContext(props);
    const visualState = useVisualState(props, isStatic);
    if (!isStatic && isBrowser) {
      useStrictMode(configAndProps, preloadedFeatures);
      const layoutProjection = getProjectionFunctionality(configAndProps);
      MeasureLayout = layoutProjection.MeasureLayout;
      context.visualElement = useVisualElement(Component, visualState, configAndProps, createVisualElement, layoutProjection.ProjectionNode);
    }
    return jsxs(MotionContext.Provider, { value: context, children: [MeasureLayout && context.visualElement ? jsx(MeasureLayout, { visualElement: context.visualElement, ...configAndProps }) : null, useRender(Component, props, useMotionRef(visualState, context.visualElement, externalRef), visualState, isStatic, context.visualElement)] });
  }
  MotionComponent.displayName = `motion.${typeof Component === "string" ? Component : `create(${(_b = (_a = Component.displayName) !== null && _a !== void 0 ? _a : Component.name) !== null && _b !== void 0 ? _b : ""})`}`;
  const ForwardRefMotionComponent = forwardRef(MotionComponent);
  ForwardRefMotionComponent[motionComponentSymbol] = Component;
  return ForwardRefMotionComponent;
}
function useLayoutId({ layoutId }) {
  const layoutGroupId = useContext(LayoutGroupContext).id;
  return layoutGroupId && layoutId !== void 0 ? layoutGroupId + "-" + layoutId : layoutId;
}
function useStrictMode(configAndProps, preloadedFeatures) {
  useContext(LazyContext).strict;
  if (process.env.NODE_ENV !== "production" && preloadedFeatures) ;
}
function getProjectionFunctionality(props) {
  const { drag, layout } = featureDefinitions;
  if (!drag && !layout)
    return {};
  const combined = { ...drag, ...layout };
  return {
    MeasureLayout: (drag === null || drag === void 0 ? void 0 : drag.isEnabled(props)) || (layout === null || layout === void 0 ? void 0 : layout.isEnabled(props)) ? combined.MeasureLayout : void 0,
    ProjectionNode: combined.ProjectionNode
  };
}
const lowercaseSVGElements = [
  "animate",
  "circle",
  "defs",
  "desc",
  "ellipse",
  "g",
  "image",
  "line",
  "filter",
  "marker",
  "mask",
  "metadata",
  "path",
  "pattern",
  "polygon",
  "polyline",
  "rect",
  "stop",
  "switch",
  "symbol",
  "svg",
  "text",
  "tspan",
  "use",
  "view"
];
function isSVGComponent(Component) {
  if (
    /**
     * If it's not a string, it's a custom React component. Currently we only support
     * HTML custom React components.
     */
    typeof Component !== "string" || /**
     * If it contains a dash, the element is a custom HTML webcomponent.
     */
    Component.includes("-")
  ) {
    return false;
  } else if (
    /**
     * If it's in our list of lowercase SVG tags, it's an SVG component
     */
    lowercaseSVGElements.indexOf(Component) > -1 || /**
     * If it contains a capital letter, it's an SVG component
     */
    /[A-Z]/u.test(Component)
  ) {
    return true;
  }
  return false;
}
function getValueState(visualElement) {
  const state = [{}, {}];
  visualElement === null || visualElement === void 0 ? void 0 : visualElement.values.forEach((value, key) => {
    state[0][key] = value.get();
    state[1][key] = value.getVelocity();
  });
  return state;
}
function resolveVariantFromProps(props, definition, custom, visualElement) {
  if (typeof definition === "function") {
    const [current, velocity] = getValueState(visualElement);
    definition = definition(custom !== void 0 ? custom : props.custom, current, velocity);
  }
  if (typeof definition === "string") {
    definition = props.variants && props.variants[definition];
  }
  if (typeof definition === "function") {
    const [current, velocity] = getValueState(visualElement);
    definition = definition(custom !== void 0 ? custom : props.custom, current, velocity);
  }
  return definition;
}
const isKeyframesTarget = (v) => {
  return Array.isArray(v);
};
const isCustomValue = (v) => {
  return Boolean(v && typeof v === "object" && v.mix && v.toValue);
};
const resolveFinalValueInKeyframes = (v) => {
  return isKeyframesTarget(v) ? v[v.length - 1] || 0 : v;
};
const isMotionValue = (value) => Boolean(value && value.getVelocity);
function resolveMotionValue(value) {
  const unwrappedValue = isMotionValue(value) ? value.get() : value;
  return isCustomValue(unwrappedValue) ? unwrappedValue.toValue() : unwrappedValue;
}
function makeState({ scrapeMotionValuesFromProps: scrapeMotionValuesFromProps2, createRenderState, onUpdate }, props, context, presenceContext) {
  const state = {
    latestValues: makeLatestValues(props, context, presenceContext, scrapeMotionValuesFromProps2),
    renderState: createRenderState()
  };
  if (onUpdate) {
    state.onMount = (instance) => onUpdate({ props, current: instance, ...state });
    state.onUpdate = (visualElement) => onUpdate(visualElement);
  }
  return state;
}
const makeUseVisualState = (config) => (props, isStatic) => {
  const context = useContext(MotionContext);
  const presenceContext = useContext(PresenceContext);
  const make = () => makeState(config, props, context, presenceContext);
  return isStatic ? make() : useConstant(make);
};
function makeLatestValues(props, context, presenceContext, scrapeMotionValues) {
  const values = {};
  const motionValues = scrapeMotionValues(props, {});
  for (const key in motionValues) {
    values[key] = resolveMotionValue(motionValues[key]);
  }
  let { initial: initial2, animate } = props;
  const isControllingVariants$1 = isControllingVariants(props);
  const isVariantNode$1 = isVariantNode(props);
  if (context && isVariantNode$1 && !isControllingVariants$1 && props.inherit !== false) {
    if (initial2 === void 0)
      initial2 = context.initial;
    if (animate === void 0)
      animate = context.animate;
  }
  let isInitialAnimationBlocked = presenceContext ? presenceContext.initial === false : false;
  isInitialAnimationBlocked = isInitialAnimationBlocked || initial2 === false;
  const variantToSet = isInitialAnimationBlocked ? animate : initial2;
  if (variantToSet && typeof variantToSet !== "boolean" && !isAnimationControls(variantToSet)) {
    const list = Array.isArray(variantToSet) ? variantToSet : [variantToSet];
    for (let i2 = 0; i2 < list.length; i2++) {
      const resolved = resolveVariantFromProps(props, list[i2]);
      if (resolved) {
        const { transitionEnd, transition, ...target } = resolved;
        for (const key in target) {
          let valueTarget = target[key];
          if (Array.isArray(valueTarget)) {
            const index = isInitialAnimationBlocked ? valueTarget.length - 1 : 0;
            valueTarget = valueTarget[index];
          }
          if (valueTarget !== null) {
            values[key] = valueTarget;
          }
        }
        for (const key in transitionEnd) {
          values[key] = transitionEnd[key];
        }
      }
    }
  }
  return values;
}
const transformPropOrder = [
  "transformPerspective",
  "x",
  "y",
  "z",
  "translateX",
  "translateY",
  "translateZ",
  "scale",
  "scaleX",
  "scaleY",
  "rotate",
  "rotateX",
  "rotateY",
  "rotateZ",
  "skew",
  "skewX",
  "skewY"
];
const transformProps = new Set(transformPropOrder);
const checkStringStartsWith = (token) => (key) => typeof key === "string" && key.startsWith(token);
const isCSSVariableName = /* @__PURE__ */ checkStringStartsWith("--");
const startsAsVariableToken = /* @__PURE__ */ checkStringStartsWith("var(--");
const isCSSVariableToken = (value) => {
  const startsWithToken = startsAsVariableToken(value);
  if (!startsWithToken)
    return false;
  return singleCssVariableRegex.test(value.split("/*")[0].trim());
};
const singleCssVariableRegex = /var\(--(?:[\w-]+\s*|[\w-]+\s*,(?:\s*[^)(\s]|\s*\((?:[^)(]|\([^)(]*\))*\))+\s*)\)$/iu;
const getValueAsType = (value, type) => {
  return type && typeof value === "number" ? type.transform(value) : value;
};
const clamp = (min, max, v) => {
  if (v > max)
    return max;
  if (v < min)
    return min;
  return v;
};
const number = {
  test: (v) => typeof v === "number",
  parse: parseFloat,
  transform: (v) => v
};
const alpha = {
  ...number,
  transform: (v) => clamp(0, 1, v)
};
const scale = {
  ...number,
  default: 1
};
const createUnitType = (unit) => ({
  test: (v) => typeof v === "string" && v.endsWith(unit) && v.split(" ").length === 1,
  parse: parseFloat,
  transform: (v) => `${v}${unit}`
});
const degrees = /* @__PURE__ */ createUnitType("deg");
const percent = /* @__PURE__ */ createUnitType("%");
const px = /* @__PURE__ */ createUnitType("px");
const vh = /* @__PURE__ */ createUnitType("vh");
const vw = /* @__PURE__ */ createUnitType("vw");
const progressPercentage = {
  ...percent,
  parse: (v) => percent.parse(v) / 100,
  transform: (v) => percent.transform(v * 100)
};
const browserNumberValueTypes = {
  // Border props
  borderWidth: px,
  borderTopWidth: px,
  borderRightWidth: px,
  borderBottomWidth: px,
  borderLeftWidth: px,
  borderRadius: px,
  radius: px,
  borderTopLeftRadius: px,
  borderTopRightRadius: px,
  borderBottomRightRadius: px,
  borderBottomLeftRadius: px,
  // Positioning props
  width: px,
  maxWidth: px,
  height: px,
  maxHeight: px,
  top: px,
  right: px,
  bottom: px,
  left: px,
  // Spacing props
  padding: px,
  paddingTop: px,
  paddingRight: px,
  paddingBottom: px,
  paddingLeft: px,
  margin: px,
  marginTop: px,
  marginRight: px,
  marginBottom: px,
  marginLeft: px,
  // Misc
  backgroundPositionX: px,
  backgroundPositionY: px
};
const transformValueTypes = {
  rotate: degrees,
  rotateX: degrees,
  rotateY: degrees,
  rotateZ: degrees,
  scale,
  scaleX: scale,
  scaleY: scale,
  scaleZ: scale,
  skew: degrees,
  skewX: degrees,
  skewY: degrees,
  distance: px,
  translateX: px,
  translateY: px,
  translateZ: px,
  x: px,
  y: px,
  z: px,
  perspective: px,
  transformPerspective: px,
  opacity: alpha,
  originX: progressPercentage,
  originY: progressPercentage,
  originZ: px
};
const int = {
  ...number,
  transform: Math.round
};
const numberValueTypes = {
  ...browserNumberValueTypes,
  ...transformValueTypes,
  zIndex: int,
  size: px,
  // SVG
  fillOpacity: alpha,
  strokeOpacity: alpha,
  numOctaves: int
};
const translateAlias = {
  x: "translateX",
  y: "translateY",
  z: "translateZ",
  transformPerspective: "perspective"
};
const numTransforms = transformPropOrder.length;
function buildTransform(latestValues, transform2, transformTemplate) {
  let transformString = "";
  let transformIsDefault = true;
  for (let i2 = 0; i2 < numTransforms; i2++) {
    const key = transformPropOrder[i2];
    const value = latestValues[key];
    if (value === void 0)
      continue;
    let valueIsDefault = true;
    if (typeof value === "number") {
      valueIsDefault = value === (key.startsWith("scale") ? 1 : 0);
    } else {
      valueIsDefault = parseFloat(value) === 0;
    }
    if (!valueIsDefault || transformTemplate) {
      const valueAsType = getValueAsType(value, numberValueTypes[key]);
      if (!valueIsDefault) {
        transformIsDefault = false;
        const transformName = translateAlias[key] || key;
        transformString += `${transformName}(${valueAsType}) `;
      }
      if (transformTemplate) {
        transform2[key] = valueAsType;
      }
    }
  }
  transformString = transformString.trim();
  if (transformTemplate) {
    transformString = transformTemplate(transform2, transformIsDefault ? "" : transformString);
  } else if (transformIsDefault) {
    transformString = "none";
  }
  return transformString;
}
function buildHTMLStyles(state, latestValues, transformTemplate) {
  const { style, vars, transformOrigin } = state;
  let hasTransform = false;
  let hasTransformOrigin = false;
  for (const key in latestValues) {
    const value = latestValues[key];
    if (transformProps.has(key)) {
      hasTransform = true;
      continue;
    } else if (isCSSVariableName(key)) {
      vars[key] = value;
      continue;
    } else {
      const valueAsType = getValueAsType(value, numberValueTypes[key]);
      if (key.startsWith("origin")) {
        hasTransformOrigin = true;
        transformOrigin[key] = valueAsType;
      } else {
        style[key] = valueAsType;
      }
    }
  }
  if (!latestValues.transform) {
    if (hasTransform || transformTemplate) {
      style.transform = buildTransform(latestValues, state.transform, transformTemplate);
    } else if (style.transform) {
      style.transform = "none";
    }
  }
  if (hasTransformOrigin) {
    const { originX = "50%", originY = "50%", originZ = 0 } = transformOrigin;
    style.transformOrigin = `${originX} ${originY} ${originZ}`;
  }
}
const dashKeys = {
  offset: "stroke-dashoffset",
  array: "stroke-dasharray"
};
const camelKeys = {
  offset: "strokeDashoffset",
  array: "strokeDasharray"
};
function buildSVGPath(attrs, length, spacing = 1, offset = 0, useDashCase = true) {
  attrs.pathLength = 1;
  const keys2 = useDashCase ? dashKeys : camelKeys;
  attrs[keys2.offset] = px.transform(-offset);
  const pathLength = px.transform(length);
  const pathSpacing = px.transform(spacing);
  attrs[keys2.array] = `${pathLength} ${pathSpacing}`;
}
function calcOrigin(origin, offset, size) {
  return typeof origin === "string" ? origin : px.transform(offset + size * origin);
}
function calcSVGTransformOrigin(dimensions, originX, originY) {
  const pxOriginX = calcOrigin(originX, dimensions.x, dimensions.width);
  const pxOriginY = calcOrigin(originY, dimensions.y, dimensions.height);
  return `${pxOriginX} ${pxOriginY}`;
}
function buildSVGAttrs(state, {
  attrX,
  attrY,
  attrScale,
  originX,
  originY,
  pathLength,
  pathSpacing = 1,
  pathOffset = 0,
  // This is object creation, which we try to avoid per-frame.
  ...latest
}, isSVGTag2, transformTemplate) {
  buildHTMLStyles(state, latest, transformTemplate);
  if (isSVGTag2) {
    if (state.style.viewBox) {
      state.attrs.viewBox = state.style.viewBox;
    }
    return;
  }
  state.attrs = state.style;
  state.style = {};
  const { attrs, style, dimensions } = state;
  if (attrs.transform) {
    if (dimensions)
      style.transform = attrs.transform;
    delete attrs.transform;
  }
  if (dimensions && (originX !== void 0 || originY !== void 0 || style.transform)) {
    style.transformOrigin = calcSVGTransformOrigin(dimensions, originX !== void 0 ? originX : 0.5, originY !== void 0 ? originY : 0.5);
  }
  if (attrX !== void 0)
    attrs.x = attrX;
  if (attrY !== void 0)
    attrs.y = attrY;
  if (attrScale !== void 0)
    attrs.scale = attrScale;
  if (pathLength !== void 0) {
    buildSVGPath(attrs, pathLength, pathSpacing, pathOffset, false);
  }
}
const createHtmlRenderState = () => ({
  style: {},
  transform: {},
  transformOrigin: {},
  vars: {}
});
const createSvgRenderState = () => ({
  ...createHtmlRenderState(),
  attrs: {}
});
const isSVGTag = (tag) => typeof tag === "string" && tag.toLowerCase() === "svg";
function renderHTML(element, { style, vars }, styleProp, projection) {
  Object.assign(element.style, style, projection && projection.getProjectionStyles(styleProp));
  for (const key in vars) {
    element.style.setProperty(key, vars[key]);
  }
}
const camelCaseAttributes = /* @__PURE__ */ new Set([
  "baseFrequency",
  "diffuseConstant",
  "kernelMatrix",
  "kernelUnitLength",
  "keySplines",
  "keyTimes",
  "limitingConeAngle",
  "markerHeight",
  "markerWidth",
  "numOctaves",
  "targetX",
  "targetY",
  "surfaceScale",
  "specularConstant",
  "specularExponent",
  "stdDeviation",
  "tableValues",
  "viewBox",
  "gradientTransform",
  "pathLength",
  "startOffset",
  "textLength",
  "lengthAdjust"
]);
function renderSVG(element, renderState, _styleProp, projection) {
  renderHTML(element, renderState, void 0, projection);
  for (const key in renderState.attrs) {
    element.setAttribute(!camelCaseAttributes.has(key) ? camelToDash(key) : key, renderState.attrs[key]);
  }
}
const scaleCorrectors = {};
function isForcedMotionValue(key, { layout, layoutId }) {
  return transformProps.has(key) || key.startsWith("origin") || (layout || layoutId !== void 0) && (!!scaleCorrectors[key] || key === "opacity");
}
function scrapeMotionValuesFromProps$1(props, prevProps, visualElement) {
  var _a;
  const { style } = props;
  const newValues = {};
  for (const key in style) {
    if (isMotionValue(style[key]) || prevProps.style && isMotionValue(prevProps.style[key]) || isForcedMotionValue(key, props) || ((_a = visualElement === null || visualElement === void 0 ? void 0 : visualElement.getValue(key)) === null || _a === void 0 ? void 0 : _a.liveStyle) !== void 0) {
      newValues[key] = style[key];
    }
  }
  return newValues;
}
function scrapeMotionValuesFromProps(props, prevProps, visualElement) {
  const newValues = scrapeMotionValuesFromProps$1(props, prevProps, visualElement);
  for (const key in props) {
    if (isMotionValue(props[key]) || isMotionValue(prevProps[key])) {
      const targetKey = transformPropOrder.indexOf(key) !== -1 ? "attr" + key.charAt(0).toUpperCase() + key.substring(1) : key;
      newValues[targetKey] = props[key];
    }
  }
  return newValues;
}
function updateSVGDimensions(instance, renderState) {
  try {
    renderState.dimensions = typeof instance.getBBox === "function" ? instance.getBBox() : instance.getBoundingClientRect();
  } catch (e) {
    renderState.dimensions = {
      x: 0,
      y: 0,
      width: 0,
      height: 0
    };
  }
}
const layoutProps = ["x", "y", "width", "height", "cx", "cy", "r"];
const svgMotionConfig = {
  useVisualState: makeUseVisualState({
    scrapeMotionValuesFromProps,
    createRenderState: createSvgRenderState,
    onUpdate: ({ props, prevProps, current, renderState, latestValues }) => {
      if (!current)
        return;
      let hasTransform = !!props.drag;
      if (!hasTransform) {
        for (const key in latestValues) {
          if (transformProps.has(key)) {
            hasTransform = true;
            break;
          }
        }
      }
      if (!hasTransform)
        return;
      let needsMeasure = !prevProps;
      if (prevProps) {
        for (let i2 = 0; i2 < layoutProps.length; i2++) {
          const key = layoutProps[i2];
          if (props[key] !== prevProps[key]) {
            needsMeasure = true;
          }
        }
      }
      if (!needsMeasure)
        return;
      frame.read(() => {
        updateSVGDimensions(current, renderState);
        frame.render(() => {
          buildSVGAttrs(renderState, latestValues, isSVGTag(current.tagName), props.transformTemplate);
          renderSVG(current, renderState);
        });
      });
    }
  })
};
const htmlMotionConfig = {
  useVisualState: makeUseVisualState({
    scrapeMotionValuesFromProps: scrapeMotionValuesFromProps$1,
    createRenderState: createHtmlRenderState
  })
};
function copyRawValuesOnly(target, source, props) {
  for (const key in source) {
    if (!isMotionValue(source[key]) && !isForcedMotionValue(key, props)) {
      target[key] = source[key];
    }
  }
}
function useInitialMotionValues({ transformTemplate }, visualState) {
  return useMemo(() => {
    const state = createHtmlRenderState();
    buildHTMLStyles(state, visualState, transformTemplate);
    return Object.assign({}, state.vars, state.style);
  }, [visualState]);
}
function useStyle(props, visualState) {
  const styleProp = props.style || {};
  const style = {};
  copyRawValuesOnly(style, styleProp, props);
  Object.assign(style, useInitialMotionValues(props, visualState));
  return style;
}
function useHTMLProps(props, visualState) {
  const htmlProps = {};
  const style = useStyle(props, visualState);
  if (props.drag && props.dragListener !== false) {
    htmlProps.draggable = false;
    style.userSelect = style.WebkitUserSelect = style.WebkitTouchCallout = "none";
    style.touchAction = props.drag === true ? "none" : `pan-${props.drag === "x" ? "y" : "x"}`;
  }
  if (props.tabIndex === void 0 && (props.onTap || props.onTapStart || props.whileTap)) {
    htmlProps.tabIndex = 0;
  }
  htmlProps.style = style;
  return htmlProps;
}
function useSVGProps(props, visualState, _isStatic, Component) {
  const visualProps = useMemo(() => {
    const state = createSvgRenderState();
    buildSVGAttrs(state, visualState, isSVGTag(Component), props.transformTemplate);
    return {
      ...state.attrs,
      style: { ...state.style }
    };
  }, [visualState]);
  if (props.style) {
    const rawStyles = {};
    copyRawValuesOnly(rawStyles, props.style, props);
    visualProps.style = { ...rawStyles, ...visualProps.style };
  }
  return visualProps;
}
function createUseRender(forwardMotionProps = false) {
  const useRender = (Component, props, ref, { latestValues }, isStatic) => {
    const useVisualProps = isSVGComponent(Component) ? useSVGProps : useHTMLProps;
    const visualProps = useVisualProps(props, latestValues, isStatic, Component);
    const filteredProps = filterProps(props, typeof Component === "string", forwardMotionProps);
    const elementProps = Component !== Fragment$1 ? { ...filteredProps, ...visualProps, ref } : {};
    const { children } = props;
    const renderedChildren = useMemo(() => isMotionValue(children) ? children.get() : children, [children]);
    return createElement(Component, {
      ...elementProps,
      children: renderedChildren
    });
  };
  return useRender;
}
function createMotionComponentFactory(preloadedFeatures, createVisualElement) {
  return function createMotionComponent(Component, { forwardMotionProps } = { forwardMotionProps: false }) {
    const baseConfig = isSVGComponent(Component) ? svgMotionConfig : htmlMotionConfig;
    const config = {
      ...baseConfig,
      preloadedFeatures,
      useRender: createUseRender(forwardMotionProps),
      createVisualElement,
      Component
    };
    return createRendererMotionComponent(config);
  };
}
const createMinimalMotionComponent = /* @__PURE__ */ createMotionComponentFactory();
const m = /* @__PURE__ */ createDOMMotionComponentProxy(createMinimalMotionComponent);
function shallowCompare(next, prev) {
  if (!Array.isArray(prev))
    return false;
  const prevLength = prev.length;
  if (prevLength !== next.length)
    return false;
  for (let i2 = 0; i2 < prevLength; i2++) {
    if (prev[i2] !== next[i2])
      return false;
  }
  return true;
}
function resolveVariant(visualElement, definition, custom) {
  const props = visualElement.getProps();
  return resolveVariantFromProps(props, definition, custom !== void 0 ? custom : props.custom, visualElement);
}
function getValueTransition(transition, key) {
  return transition ? transition[key] || transition["default"] || transition : void 0;
}
const positionalKeys = /* @__PURE__ */ new Set([
  "width",
  "height",
  "top",
  "left",
  "right",
  "bottom",
  ...transformPropOrder
]);
let now;
function clearTime() {
  now = void 0;
}
const time = {
  now: () => {
    if (now === void 0) {
      time.set(frameData.isProcessing || MotionGlobalConfig.useManualTiming ? frameData.timestamp : performance.now());
    }
    return now;
  },
  set: (newTime) => {
    now = newTime;
    queueMicrotask(clearTime);
  }
};
function addUniqueItem(arr, item) {
  if (arr.indexOf(item) === -1)
    arr.push(item);
}
function removeItem(arr, item) {
  const index = arr.indexOf(item);
  if (index > -1)
    arr.splice(index, 1);
}
class SubscriptionManager {
  constructor() {
    this.subscriptions = [];
  }
  add(handler) {
    addUniqueItem(this.subscriptions, handler);
    return () => removeItem(this.subscriptions, handler);
  }
  notify(a, b, c) {
    const numSubscriptions = this.subscriptions.length;
    if (!numSubscriptions)
      return;
    if (numSubscriptions === 1) {
      this.subscriptions[0](a, b, c);
    } else {
      for (let i2 = 0; i2 < numSubscriptions; i2++) {
        const handler = this.subscriptions[i2];
        handler && handler(a, b, c);
      }
    }
  }
  getSize() {
    return this.subscriptions.length;
  }
  clear() {
    this.subscriptions.length = 0;
  }
}
function velocityPerSecond(velocity, frameDuration) {
  return frameDuration ? velocity * (1e3 / frameDuration) : 0;
}
const MAX_VELOCITY_DELTA = 30;
const isFloat = (value) => {
  return !isNaN(parseFloat(value));
};
const collectMotionValues = {
  current: void 0
};
class MotionValue {
  /**
   * @param init - The initiating value
   * @param config - Optional configuration options
   *
   * -  `transformer`: A function to transform incoming values with.
   *
   * @internal
   */
  constructor(init, options = {}) {
    this.version = "11.18.2";
    this.canTrackVelocity = null;
    this.events = {};
    this.updateAndNotify = (v, render2 = true) => {
      const currentTime = time.now();
      if (this.updatedAt !== currentTime) {
        this.setPrevFrameValue();
      }
      this.prev = this.current;
      this.setCurrent(v);
      if (this.current !== this.prev && this.events.change) {
        this.events.change.notify(this.current);
      }
      if (render2 && this.events.renderRequest) {
        this.events.renderRequest.notify(this.current);
      }
    };
    this.hasAnimated = false;
    this.setCurrent(init);
    this.owner = options.owner;
  }
  setCurrent(current) {
    this.current = current;
    this.updatedAt = time.now();
    if (this.canTrackVelocity === null && current !== void 0) {
      this.canTrackVelocity = isFloat(this.current);
    }
  }
  setPrevFrameValue(prevFrameValue = this.current) {
    this.prevFrameValue = prevFrameValue;
    this.prevUpdatedAt = this.updatedAt;
  }
  /**
   * Adds a function that will be notified when the `MotionValue` is updated.
   *
   * It returns a function that, when called, will cancel the subscription.
   *
   * When calling `onChange` inside a React component, it should be wrapped with the
   * `useEffect` hook. As it returns an unsubscribe function, this should be returned
   * from the `useEffect` function to ensure you don't add duplicate subscribers..
   *
   * ```jsx
   * export const MyComponent = () => {
   *   const x = useMotionValue(0)
   *   const y = useMotionValue(0)
   *   const opacity = useMotionValue(1)
   *
   *   useEffect(() => {
   *     function updateOpacity() {
   *       const maxXY = Math.max(x.get(), y.get())
   *       const newOpacity = transform(maxXY, [0, 100], [1, 0])
   *       opacity.set(newOpacity)
   *     }
   *
   *     const unsubscribeX = x.on("change", updateOpacity)
   *     const unsubscribeY = y.on("change", updateOpacity)
   *
   *     return () => {
   *       unsubscribeX()
   *       unsubscribeY()
   *     }
   *   }, [])
   *
   *   return <motion.div style={{ x }} />
   * }
   * ```
   *
   * @param subscriber - A function that receives the latest value.
   * @returns A function that, when called, will cancel this subscription.
   *
   * @deprecated
   */
  onChange(subscription) {
    if (process.env.NODE_ENV !== "production") {
      warnOnce(false, `value.onChange(callback) is deprecated. Switch to value.on("change", callback).`);
    }
    return this.on("change", subscription);
  }
  on(eventName, callback) {
    if (!this.events[eventName]) {
      this.events[eventName] = new SubscriptionManager();
    }
    const unsubscribe = this.events[eventName].add(callback);
    if (eventName === "change") {
      return () => {
        unsubscribe();
        frame.read(() => {
          if (!this.events.change.getSize()) {
            this.stop();
          }
        });
      };
    }
    return unsubscribe;
  }
  clearListeners() {
    for (const eventManagers in this.events) {
      this.events[eventManagers].clear();
    }
  }
  /**
   * Attaches a passive effect to the `MotionValue`.
   *
   * @internal
   */
  attach(passiveEffect, stopPassiveEffect) {
    this.passiveEffect = passiveEffect;
    this.stopPassiveEffect = stopPassiveEffect;
  }
  /**
   * Sets the state of the `MotionValue`.
   *
   * @remarks
   *
   * ```jsx
   * const x = useMotionValue(0)
   * x.set(10)
   * ```
   *
   * @param latest - Latest value to set.
   * @param render - Whether to notify render subscribers. Defaults to `true`
   *
   * @public
   */
  set(v, render2 = true) {
    if (!render2 || !this.passiveEffect) {
      this.updateAndNotify(v, render2);
    } else {
      this.passiveEffect(v, this.updateAndNotify);
    }
  }
  setWithVelocity(prev, current, delta) {
    this.set(current);
    this.prev = void 0;
    this.prevFrameValue = prev;
    this.prevUpdatedAt = this.updatedAt - delta;
  }
  /**
   * Set the state of the `MotionValue`, stopping any active animations,
   * effects, and resets velocity to `0`.
   */
  jump(v, endAnimation = true) {
    this.updateAndNotify(v);
    this.prev = v;
    this.prevUpdatedAt = this.prevFrameValue = void 0;
    endAnimation && this.stop();
    if (this.stopPassiveEffect)
      this.stopPassiveEffect();
  }
  /**
   * Returns the latest state of `MotionValue`
   *
   * @returns - The latest state of `MotionValue`
   *
   * @public
   */
  get() {
    if (collectMotionValues.current) {
      collectMotionValues.current.push(this);
    }
    return this.current;
  }
  /**
   * @public
   */
  getPrevious() {
    return this.prev;
  }
  /**
   * Returns the latest velocity of `MotionValue`
   *
   * @returns - The latest velocity of `MotionValue`. Returns `0` if the state is non-numerical.
   *
   * @public
   */
  getVelocity() {
    const currentTime = time.now();
    if (!this.canTrackVelocity || this.prevFrameValue === void 0 || currentTime - this.updatedAt > MAX_VELOCITY_DELTA) {
      return 0;
    }
    const delta = Math.min(this.updatedAt - this.prevUpdatedAt, MAX_VELOCITY_DELTA);
    return velocityPerSecond(parseFloat(this.current) - parseFloat(this.prevFrameValue), delta);
  }
  /**
   * Registers a new animation to control this `MotionValue`. Only one
   * animation can drive a `MotionValue` at one time.
   *
   * ```jsx
   * value.start()
   * ```
   *
   * @param animation - A function that starts the provided animation
   *
   * @internal
   */
  start(startAnimation) {
    this.stop();
    return new Promise((resolve) => {
      this.hasAnimated = true;
      this.animation = startAnimation(resolve);
      if (this.events.animationStart) {
        this.events.animationStart.notify();
      }
    }).then(() => {
      if (this.events.animationComplete) {
        this.events.animationComplete.notify();
      }
      this.clearAnimation();
    });
  }
  /**
   * Stop the currently active animation.
   *
   * @public
   */
  stop() {
    if (this.animation) {
      this.animation.stop();
      if (this.events.animationCancel) {
        this.events.animationCancel.notify();
      }
    }
    this.clearAnimation();
  }
  /**
   * Returns `true` if this value is currently animating.
   *
   * @public
   */
  isAnimating() {
    return !!this.animation;
  }
  clearAnimation() {
    delete this.animation;
  }
  /**
   * Destroy and clean up subscribers to this `MotionValue`.
   *
   * The `MotionValue` hooks like `useMotionValue` and `useTransform` automatically
   * handle the lifecycle of the returned `MotionValue`, so this method is only necessary if you've manually
   * created a `MotionValue` via the `motionValue` function.
   *
   * @public
   */
  destroy() {
    this.clearListeners();
    this.stop();
    if (this.stopPassiveEffect) {
      this.stopPassiveEffect();
    }
  }
}
function motionValue(init, options) {
  return new MotionValue(init, options);
}
function setMotionValue(visualElement, key, value) {
  if (visualElement.hasValue(key)) {
    visualElement.getValue(key).set(value);
  } else {
    visualElement.addValue(key, motionValue(value));
  }
}
function setTarget(visualElement, definition) {
  const resolved = resolveVariant(visualElement, definition);
  let { transitionEnd = {}, transition = {}, ...target } = resolved || {};
  target = { ...target, ...transitionEnd };
  for (const key in target) {
    const value = resolveFinalValueInKeyframes(target[key]);
    setMotionValue(visualElement, key, value);
  }
}
function isWillChangeMotionValue(value) {
  return Boolean(isMotionValue(value) && value.add);
}
function addValueToWillChange(visualElement, key) {
  const willChange = visualElement.getValue("willChange");
  if (isWillChangeMotionValue(willChange)) {
    return willChange.add(key);
  }
}
function getOptimisedAppearId(visualElement) {
  return visualElement.props[optimizedAppearDataAttribute];
}
// @__NO_SIDE_EFFECTS__
function memo(callback) {
  let result;
  return () => {
    if (result === void 0)
      result = callback();
    return result;
  };
}
const supportsScrollTimeline = /* @__PURE__ */ memo(() => window.ScrollTimeline !== void 0);
class BaseGroupPlaybackControls {
  constructor(animations2) {
    this.stop = () => this.runAll("stop");
    this.animations = animations2.filter(Boolean);
  }
  get finished() {
    return Promise.all(this.animations.map((animation) => "finished" in animation ? animation.finished : animation));
  }
  /**
   * TODO: Filter out cancelled or stopped animations before returning
   */
  getAll(propName) {
    return this.animations[0][propName];
  }
  setAll(propName, newValue) {
    for (let i2 = 0; i2 < this.animations.length; i2++) {
      this.animations[i2][propName] = newValue;
    }
  }
  attachTimeline(timeline, fallback) {
    const subscriptions = this.animations.map((animation) => {
      if (supportsScrollTimeline() && animation.attachTimeline) {
        return animation.attachTimeline(timeline);
      } else if (typeof fallback === "function") {
        return fallback(animation);
      }
    });
    return () => {
      subscriptions.forEach((cancel, i2) => {
        cancel && cancel();
        this.animations[i2].stop();
      });
    };
  }
  get time() {
    return this.getAll("time");
  }
  set time(time2) {
    this.setAll("time", time2);
  }
  get speed() {
    return this.getAll("speed");
  }
  set speed(speed) {
    this.setAll("speed", speed);
  }
  get startTime() {
    return this.getAll("startTime");
  }
  get duration() {
    let max = 0;
    for (let i2 = 0; i2 < this.animations.length; i2++) {
      max = Math.max(max, this.animations[i2].duration);
    }
    return max;
  }
  runAll(methodName) {
    this.animations.forEach((controls) => controls[methodName]());
  }
  flatten() {
    this.runAll("flatten");
  }
  play() {
    this.runAll("play");
  }
  pause() {
    this.runAll("pause");
  }
  cancel() {
    this.runAll("cancel");
  }
  complete() {
    this.runAll("complete");
  }
}
class GroupPlaybackControls extends BaseGroupPlaybackControls {
  then(onResolve, onReject) {
    return Promise.all(this.animations).then(onResolve).catch(onReject);
  }
}
const secondsToMilliseconds = /* @__NO_SIDE_EFFECTS__ */ (seconds) => seconds * 1e3;
const millisecondsToSeconds = /* @__NO_SIDE_EFFECTS__ */ (milliseconds) => milliseconds / 1e3;
function isGenerator(type) {
  return typeof type === "function";
}
function attachTimeline(animation, timeline) {
  animation.timeline = timeline;
  animation.onfinish = null;
}
const isBezierDefinition = (easing) => Array.isArray(easing) && typeof easing[0] === "number";
const supportsFlags = {
  linearEasing: void 0
};
function memoSupports(callback, supportsFlag) {
  const memoized = /* @__PURE__ */ memo(callback);
  return () => {
    var _a;
    return (_a = supportsFlags[supportsFlag]) !== null && _a !== void 0 ? _a : memoized();
  };
}
const supportsLinearEasing = /* @__PURE__ */ memoSupports(() => {
  try {
    document.createElement("div").animate({ opacity: 0 }, { easing: "linear(0, 1)" });
  } catch (e) {
    return false;
  }
  return true;
}, "linearEasing");
const progress = /* @__NO_SIDE_EFFECTS__ */ (from, to, value) => {
  const toFromDifference = to - from;
  return toFromDifference === 0 ? 1 : (value - from) / toFromDifference;
};
const generateLinearEasing = (easing, duration, resolution = 10) => {
  let points = "";
  const numPoints = Math.max(Math.round(duration / resolution), 2);
  for (let i2 = 0; i2 < numPoints; i2++) {
    points += easing(/* @__PURE__ */ progress(0, numPoints - 1, i2)) + ", ";
  }
  return `linear(${points.substring(0, points.length - 2)})`;
};
function isWaapiSupportedEasing(easing) {
  return Boolean(typeof easing === "function" && supportsLinearEasing() || !easing || typeof easing === "string" && (easing in supportedWaapiEasing || supportsLinearEasing()) || isBezierDefinition(easing) || Array.isArray(easing) && easing.every(isWaapiSupportedEasing));
}
const cubicBezierAsString = ([a, b, c, d]) => `cubic-bezier(${a}, ${b}, ${c}, ${d})`;
const supportedWaapiEasing = {
  linear: "linear",
  ease: "ease",
  easeIn: "ease-in",
  easeOut: "ease-out",
  easeInOut: "ease-in-out",
  circIn: /* @__PURE__ */ cubicBezierAsString([0, 0.65, 0.55, 1]),
  circOut: /* @__PURE__ */ cubicBezierAsString([0.55, 0, 1, 0.45]),
  backIn: /* @__PURE__ */ cubicBezierAsString([0.31, 0.01, 0.66, -0.59]),
  backOut: /* @__PURE__ */ cubicBezierAsString([0.33, 1.53, 0.69, 0.99])
};
function mapEasingToNativeEasing(easing, duration) {
  if (!easing) {
    return void 0;
  } else if (typeof easing === "function" && supportsLinearEasing()) {
    return generateLinearEasing(easing, duration);
  } else if (isBezierDefinition(easing)) {
    return cubicBezierAsString(easing);
  } else if (Array.isArray(easing)) {
    return easing.map((segmentEasing) => mapEasingToNativeEasing(segmentEasing, duration) || supportedWaapiEasing.easeOut);
  } else {
    return supportedWaapiEasing[easing];
  }
}
const calcBezier = (t, a1, a2) => (((1 - 3 * a2 + 3 * a1) * t + (3 * a2 - 6 * a1)) * t + 3 * a1) * t;
const subdivisionPrecision = 1e-7;
const subdivisionMaxIterations = 12;
function binarySubdivide(x, lowerBound, upperBound, mX1, mX2) {
  let currentX;
  let currentT;
  let i2 = 0;
  do {
    currentT = lowerBound + (upperBound - lowerBound) / 2;
    currentX = calcBezier(currentT, mX1, mX2) - x;
    if (currentX > 0) {
      upperBound = currentT;
    } else {
      lowerBound = currentT;
    }
  } while (Math.abs(currentX) > subdivisionPrecision && ++i2 < subdivisionMaxIterations);
  return currentT;
}
function cubicBezier(mX1, mY1, mX2, mY2) {
  if (mX1 === mY1 && mX2 === mY2)
    return noop;
  const getTForX = (aX) => binarySubdivide(aX, 0, 1, mX1, mX2);
  return (t) => t === 0 || t === 1 ? t : calcBezier(getTForX(t), mY1, mY2);
}
const mirrorEasing = (easing) => (p) => p <= 0.5 ? easing(2 * p) / 2 : (2 - easing(2 * (1 - p))) / 2;
const reverseEasing = (easing) => (p) => 1 - easing(1 - p);
const backOut = /* @__PURE__ */ cubicBezier(0.33, 1.53, 0.69, 0.99);
const backIn = /* @__PURE__ */ reverseEasing(backOut);
const backInOut = /* @__PURE__ */ mirrorEasing(backIn);
const anticipate = (p) => (p *= 2) < 1 ? 0.5 * backIn(p) : 0.5 * (2 - Math.pow(2, -10 * (p - 1)));
const circIn = (p) => 1 - Math.sin(Math.acos(p));
const circOut = reverseEasing(circIn);
const circInOut = mirrorEasing(circIn);
const isZeroValueString = (v) => /^0[^.\s]+$/u.test(v);
function isNone(value) {
  if (typeof value === "number") {
    return value === 0;
  } else if (value !== null) {
    return value === "none" || value === "0" || isZeroValueString(value);
  } else {
    return true;
  }
}
const sanitize = (v) => Math.round(v * 1e5) / 1e5;
const floatRegex = /-?(?:\d+(?:\.\d+)?|\.\d+)/gu;
function isNullish(v) {
  return v == null;
}
const singleColorRegex = /^(?:#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+%?[,\s]+){2}-?[\d.]+%?\s*(?:[,/]\s*)?(?:\b\d+(?:\.\d+)?|\.\d+)?%?\))$/iu;
const isColorString = (type, testProp) => (v) => {
  return Boolean(typeof v === "string" && singleColorRegex.test(v) && v.startsWith(type) || testProp && !isNullish(v) && Object.prototype.hasOwnProperty.call(v, testProp));
};
const splitColor = (aName, bName, cName) => (v) => {
  if (typeof v !== "string")
    return v;
  const [a, b, c, alpha2] = v.match(floatRegex);
  return {
    [aName]: parseFloat(a),
    [bName]: parseFloat(b),
    [cName]: parseFloat(c),
    alpha: alpha2 !== void 0 ? parseFloat(alpha2) : 1
  };
};
const clampRgbUnit = (v) => clamp(0, 255, v);
const rgbUnit = {
  ...number,
  transform: (v) => Math.round(clampRgbUnit(v))
};
const rgba = {
  test: /* @__PURE__ */ isColorString("rgb", "red"),
  parse: /* @__PURE__ */ splitColor("red", "green", "blue"),
  transform: ({ red, green, blue, alpha: alpha$1 = 1 }) => "rgba(" + rgbUnit.transform(red) + ", " + rgbUnit.transform(green) + ", " + rgbUnit.transform(blue) + ", " + sanitize(alpha.transform(alpha$1)) + ")"
};
function parseHex(v) {
  let r = "";
  let g = "";
  let b = "";
  let a = "";
  if (v.length > 5) {
    r = v.substring(1, 3);
    g = v.substring(3, 5);
    b = v.substring(5, 7);
    a = v.substring(7, 9);
  } else {
    r = v.substring(1, 2);
    g = v.substring(2, 3);
    b = v.substring(3, 4);
    a = v.substring(4, 5);
    r += r;
    g += g;
    b += b;
    a += a;
  }
  return {
    red: parseInt(r, 16),
    green: parseInt(g, 16),
    blue: parseInt(b, 16),
    alpha: a ? parseInt(a, 16) / 255 : 1
  };
}
const hex = {
  test: /* @__PURE__ */ isColorString("#"),
  parse: parseHex,
  transform: rgba.transform
};
const hsla = {
  test: /* @__PURE__ */ isColorString("hsl", "hue"),
  parse: /* @__PURE__ */ splitColor("hue", "saturation", "lightness"),
  transform: ({ hue, saturation, lightness, alpha: alpha$1 = 1 }) => {
    return "hsla(" + Math.round(hue) + ", " + percent.transform(sanitize(saturation)) + ", " + percent.transform(sanitize(lightness)) + ", " + sanitize(alpha.transform(alpha$1)) + ")";
  }
};
const color = {
  test: (v) => rgba.test(v) || hex.test(v) || hsla.test(v),
  parse: (v) => {
    if (rgba.test(v)) {
      return rgba.parse(v);
    } else if (hsla.test(v)) {
      return hsla.parse(v);
    } else {
      return hex.parse(v);
    }
  },
  transform: (v) => {
    return typeof v === "string" ? v : v.hasOwnProperty("red") ? rgba.transform(v) : hsla.transform(v);
  }
};
const colorRegex = /(?:#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+%?[,\s]+){2}-?[\d.]+%?\s*(?:[,/]\s*)?(?:\b\d+(?:\.\d+)?|\.\d+)?%?\))/giu;
function test(v) {
  var _a, _b;
  return isNaN(v) && typeof v === "string" && (((_a = v.match(floatRegex)) === null || _a === void 0 ? void 0 : _a.length) || 0) + (((_b = v.match(colorRegex)) === null || _b === void 0 ? void 0 : _b.length) || 0) > 0;
}
const NUMBER_TOKEN = "number";
const COLOR_TOKEN = "color";
const VAR_TOKEN = "var";
const VAR_FUNCTION_TOKEN = "var(";
const SPLIT_TOKEN = "${}";
const complexRegex = /var\s*\(\s*--(?:[\w-]+\s*|[\w-]+\s*,(?:\s*[^)(\s]|\s*\((?:[^)(]|\([^)(]*\))*\))+\s*)\)|#[\da-f]{3,8}|(?:rgb|hsl)a?\((?:-?[\d.]+%?[,\s]+){2}-?[\d.]+%?\s*(?:[,/]\s*)?(?:\b\d+(?:\.\d+)?|\.\d+)?%?\)|-?(?:\d+(?:\.\d+)?|\.\d+)/giu;
function analyseComplexValue(value) {
  const originalValue = value.toString();
  const values = [];
  const indexes = {
    color: [],
    number: [],
    var: []
  };
  const types = [];
  let i2 = 0;
  const tokenised = originalValue.replace(complexRegex, (parsedValue) => {
    if (color.test(parsedValue)) {
      indexes.color.push(i2);
      types.push(COLOR_TOKEN);
      values.push(color.parse(parsedValue));
    } else if (parsedValue.startsWith(VAR_FUNCTION_TOKEN)) {
      indexes.var.push(i2);
      types.push(VAR_TOKEN);
      values.push(parsedValue);
    } else {
      indexes.number.push(i2);
      types.push(NUMBER_TOKEN);
      values.push(parseFloat(parsedValue));
    }
    ++i2;
    return SPLIT_TOKEN;
  });
  const split = tokenised.split(SPLIT_TOKEN);
  return { values, split, indexes, types };
}
function parseComplexValue(v) {
  return analyseComplexValue(v).values;
}
function createTransformer(source) {
  const { split, types } = analyseComplexValue(source);
  const numSections = split.length;
  return (v) => {
    let output = "";
    for (let i2 = 0; i2 < numSections; i2++) {
      output += split[i2];
      if (v[i2] !== void 0) {
        const type = types[i2];
        if (type === NUMBER_TOKEN) {
          output += sanitize(v[i2]);
        } else if (type === COLOR_TOKEN) {
          output += color.transform(v[i2]);
        } else {
          output += v[i2];
        }
      }
    }
    return output;
  };
}
const convertNumbersToZero = (v) => typeof v === "number" ? 0 : v;
function getAnimatableNone$1(v) {
  const parsed = parseComplexValue(v);
  const transformer = createTransformer(v);
  return transformer(parsed.map(convertNumbersToZero));
}
const complex = {
  test,
  parse: parseComplexValue,
  createTransformer,
  getAnimatableNone: getAnimatableNone$1
};
const maxDefaults = /* @__PURE__ */ new Set(["brightness", "contrast", "saturate", "opacity"]);
function applyDefaultFilter(v) {
  const [name, value] = v.slice(0, -1).split("(");
  if (name === "drop-shadow")
    return v;
  const [number2] = value.match(floatRegex) || [];
  if (!number2)
    return v;
  const unit = value.replace(number2, "");
  let defaultValue = maxDefaults.has(name) ? 1 : 0;
  if (number2 !== value)
    defaultValue *= 100;
  return name + "(" + defaultValue + unit + ")";
}
const functionRegex = /\b([a-z-]*)\(.*?\)/gu;
const filter = {
  ...complex,
  getAnimatableNone: (v) => {
    const functions = v.match(functionRegex);
    return functions ? functions.map(applyDefaultFilter).join(" ") : v;
  }
};
const defaultValueTypes = {
  ...numberValueTypes,
  // Color props
  color,
  backgroundColor: color,
  outlineColor: color,
  fill: color,
  stroke: color,
  // Border props
  borderColor: color,
  borderTopColor: color,
  borderRightColor: color,
  borderBottomColor: color,
  borderLeftColor: color,
  filter,
  WebkitFilter: filter
};
const getDefaultValueType = (key) => defaultValueTypes[key];
function getAnimatableNone(key, value) {
  let defaultValueType = getDefaultValueType(key);
  if (defaultValueType !== filter)
    defaultValueType = complex;
  return defaultValueType.getAnimatableNone ? defaultValueType.getAnimatableNone(value) : void 0;
}
const invalidTemplates = /* @__PURE__ */ new Set(["auto", "none", "0"]);
function makeNoneKeyframesAnimatable(unresolvedKeyframes, noneKeyframeIndexes, name) {
  let i2 = 0;
  let animatableTemplate = void 0;
  while (i2 < unresolvedKeyframes.length && !animatableTemplate) {
    const keyframe = unresolvedKeyframes[i2];
    if (typeof keyframe === "string" && !invalidTemplates.has(keyframe) && analyseComplexValue(keyframe).values.length) {
      animatableTemplate = unresolvedKeyframes[i2];
    }
    i2++;
  }
  if (animatableTemplate && name) {
    for (const noneIndex of noneKeyframeIndexes) {
      unresolvedKeyframes[noneIndex] = getAnimatableNone(name, animatableTemplate);
    }
  }
}
const isNumOrPxType = (v) => v === number || v === px;
const getPosFromMatrix = (matrix, pos) => parseFloat(matrix.split(", ")[pos]);
const getTranslateFromMatrix = (pos2, pos3) => (_bbox, { transform: transform2 }) => {
  if (transform2 === "none" || !transform2)
    return 0;
  const matrix3d = transform2.match(/^matrix3d\((.+)\)$/u);
  if (matrix3d) {
    return getPosFromMatrix(matrix3d[1], pos3);
  } else {
    const matrix = transform2.match(/^matrix\((.+)\)$/u);
    if (matrix) {
      return getPosFromMatrix(matrix[1], pos2);
    } else {
      return 0;
    }
  }
};
const transformKeys = /* @__PURE__ */ new Set(["x", "y", "z"]);
const nonTranslationalTransformKeys = transformPropOrder.filter((key) => !transformKeys.has(key));
function removeNonTranslationalTransform(visualElement) {
  const removedTransforms = [];
  nonTranslationalTransformKeys.forEach((key) => {
    const value = visualElement.getValue(key);
    if (value !== void 0) {
      removedTransforms.push([key, value.get()]);
      value.set(key.startsWith("scale") ? 1 : 0);
    }
  });
  return removedTransforms;
}
const positionalValues = {
  // Dimensions
  width: ({ x }, { paddingLeft = "0", paddingRight = "0" }) => x.max - x.min - parseFloat(paddingLeft) - parseFloat(paddingRight),
  height: ({ y }, { paddingTop = "0", paddingBottom = "0" }) => y.max - y.min - parseFloat(paddingTop) - parseFloat(paddingBottom),
  top: (_bbox, { top }) => parseFloat(top),
  left: (_bbox, { left }) => parseFloat(left),
  bottom: ({ y }, { top }) => parseFloat(top) + (y.max - y.min),
  right: ({ x }, { left }) => parseFloat(left) + (x.max - x.min),
  // Transform
  x: getTranslateFromMatrix(4, 13),
  y: getTranslateFromMatrix(5, 14)
};
positionalValues.translateX = positionalValues.x;
positionalValues.translateY = positionalValues.y;
const toResolve = /* @__PURE__ */ new Set();
let isScheduled = false;
let anyNeedsMeasurement = false;
function measureAllKeyframes() {
  if (anyNeedsMeasurement) {
    const resolversToMeasure = Array.from(toResolve).filter((resolver) => resolver.needsMeasurement);
    const elementsToMeasure = new Set(resolversToMeasure.map((resolver) => resolver.element));
    const transformsToRestore = /* @__PURE__ */ new Map();
    elementsToMeasure.forEach((element) => {
      const removedTransforms = removeNonTranslationalTransform(element);
      if (!removedTransforms.length)
        return;
      transformsToRestore.set(element, removedTransforms);
      element.render();
    });
    resolversToMeasure.forEach((resolver) => resolver.measureInitialState());
    elementsToMeasure.forEach((element) => {
      element.render();
      const restore = transformsToRestore.get(element);
      if (restore) {
        restore.forEach(([key, value]) => {
          var _a;
          (_a = element.getValue(key)) === null || _a === void 0 ? void 0 : _a.set(value);
        });
      }
    });
    resolversToMeasure.forEach((resolver) => resolver.measureEndState());
    resolversToMeasure.forEach((resolver) => {
      if (resolver.suspendedScrollY !== void 0) {
        window.scrollTo(0, resolver.suspendedScrollY);
      }
    });
  }
  anyNeedsMeasurement = false;
  isScheduled = false;
  toResolve.forEach((resolver) => resolver.complete());
  toResolve.clear();
}
function readAllKeyframes() {
  toResolve.forEach((resolver) => {
    resolver.readKeyframes();
    if (resolver.needsMeasurement) {
      anyNeedsMeasurement = true;
    }
  });
}
function flushKeyframeResolvers() {
  readAllKeyframes();
  measureAllKeyframes();
}
class KeyframeResolver {
  constructor(unresolvedKeyframes, onComplete, name, motionValue2, element, isAsync = false) {
    this.isComplete = false;
    this.isAsync = false;
    this.needsMeasurement = false;
    this.isScheduled = false;
    this.unresolvedKeyframes = [...unresolvedKeyframes];
    this.onComplete = onComplete;
    this.name = name;
    this.motionValue = motionValue2;
    this.element = element;
    this.isAsync = isAsync;
  }
  scheduleResolve() {
    this.isScheduled = true;
    if (this.isAsync) {
      toResolve.add(this);
      if (!isScheduled) {
        isScheduled = true;
        frame.read(readAllKeyframes);
        frame.resolveKeyframes(measureAllKeyframes);
      }
    } else {
      this.readKeyframes();
      this.complete();
    }
  }
  readKeyframes() {
    const { unresolvedKeyframes, name, element, motionValue: motionValue2 } = this;
    for (let i2 = 0; i2 < unresolvedKeyframes.length; i2++) {
      if (unresolvedKeyframes[i2] === null) {
        if (i2 === 0) {
          const currentValue = motionValue2 === null || motionValue2 === void 0 ? void 0 : motionValue2.get();
          const finalKeyframe = unresolvedKeyframes[unresolvedKeyframes.length - 1];
          if (currentValue !== void 0) {
            unresolvedKeyframes[0] = currentValue;
          } else if (element && name) {
            const valueAsRead = element.readValue(name, finalKeyframe);
            if (valueAsRead !== void 0 && valueAsRead !== null) {
              unresolvedKeyframes[0] = valueAsRead;
            }
          }
          if (unresolvedKeyframes[0] === void 0) {
            unresolvedKeyframes[0] = finalKeyframe;
          }
          if (motionValue2 && currentValue === void 0) {
            motionValue2.set(unresolvedKeyframes[0]);
          }
        } else {
          unresolvedKeyframes[i2] = unresolvedKeyframes[i2 - 1];
        }
      }
    }
  }
  setFinalKeyframe() {
  }
  measureInitialState() {
  }
  renderEndStyles() {
  }
  measureEndState() {
  }
  complete() {
    this.isComplete = true;
    this.onComplete(this.unresolvedKeyframes, this.finalKeyframe);
    toResolve.delete(this);
  }
  cancel() {
    if (!this.isComplete) {
      this.isScheduled = false;
      toResolve.delete(this);
    }
  }
  resume() {
    if (!this.isComplete)
      this.scheduleResolve();
  }
}
const isNumericalString = (v) => /^-?(?:\d+(?:\.\d+)?|\.\d+)$/u.test(v);
const splitCSSVariableRegex = (
  // eslint-disable-next-line redos-detector/no-unsafe-regex -- false positive, as it can match a lot of words
  /^var\(--(?:([\w-]+)|([\w-]+), ?([a-zA-Z\d ()%#.,-]+))\)/u
);
function parseCSSVariable(current) {
  const match = splitCSSVariableRegex.exec(current);
  if (!match)
    return [,];
  const [, token1, token2, fallback] = match;
  return [`--${token1 !== null && token1 !== void 0 ? token1 : token2}`, fallback];
}
const maxDepth = 4;
function getVariableValue(current, element, depth = 1) {
  invariant(depth <= maxDepth, `Max CSS variable fallback depth detected in property "${current}". This may indicate a circular fallback dependency.`);
  const [token, fallback] = parseCSSVariable(current);
  if (!token)
    return;
  const resolved = window.getComputedStyle(element).getPropertyValue(token);
  if (resolved) {
    const trimmed = resolved.trim();
    return isNumericalString(trimmed) ? parseFloat(trimmed) : trimmed;
  }
  return isCSSVariableToken(fallback) ? getVariableValue(fallback, element, depth + 1) : fallback;
}
const testValueType = (v) => (type) => type.test(v);
const auto = {
  test: (v) => v === "auto",
  parse: (v) => v
};
const dimensionValueTypes = [number, px, percent, degrees, vw, vh, auto];
const findDimensionValueType = (v) => dimensionValueTypes.find(testValueType(v));
class DOMKeyframesResolver extends KeyframeResolver {
  constructor(unresolvedKeyframes, onComplete, name, motionValue2, element) {
    super(unresolvedKeyframes, onComplete, name, motionValue2, element, true);
  }
  readKeyframes() {
    const { unresolvedKeyframes, element, name } = this;
    if (!element || !element.current)
      return;
    super.readKeyframes();
    for (let i2 = 0; i2 < unresolvedKeyframes.length; i2++) {
      let keyframe = unresolvedKeyframes[i2];
      if (typeof keyframe === "string") {
        keyframe = keyframe.trim();
        if (isCSSVariableToken(keyframe)) {
          const resolved = getVariableValue(keyframe, element.current);
          if (resolved !== void 0) {
            unresolvedKeyframes[i2] = resolved;
          }
          if (i2 === unresolvedKeyframes.length - 1) {
            this.finalKeyframe = keyframe;
          }
        }
      }
    }
    this.resolveNoneKeyframes();
    if (!positionalKeys.has(name) || unresolvedKeyframes.length !== 2) {
      return;
    }
    const [origin, target] = unresolvedKeyframes;
    const originType = findDimensionValueType(origin);
    const targetType = findDimensionValueType(target);
    if (originType === targetType)
      return;
    if (isNumOrPxType(originType) && isNumOrPxType(targetType)) {
      for (let i2 = 0; i2 < unresolvedKeyframes.length; i2++) {
        const value = unresolvedKeyframes[i2];
        if (typeof value === "string") {
          unresolvedKeyframes[i2] = parseFloat(value);
        }
      }
    } else {
      this.needsMeasurement = true;
    }
  }
  resolveNoneKeyframes() {
    const { unresolvedKeyframes, name } = this;
    const noneKeyframeIndexes = [];
    for (let i2 = 0; i2 < unresolvedKeyframes.length; i2++) {
      if (isNone(unresolvedKeyframes[i2])) {
        noneKeyframeIndexes.push(i2);
      }
    }
    if (noneKeyframeIndexes.length) {
      makeNoneKeyframesAnimatable(unresolvedKeyframes, noneKeyframeIndexes, name);
    }
  }
  measureInitialState() {
    const { element, unresolvedKeyframes, name } = this;
    if (!element || !element.current)
      return;
    if (name === "height") {
      this.suspendedScrollY = window.pageYOffset;
    }
    this.measuredOrigin = positionalValues[name](element.measureViewportBox(), window.getComputedStyle(element.current));
    unresolvedKeyframes[0] = this.measuredOrigin;
    const measureKeyframe = unresolvedKeyframes[unresolvedKeyframes.length - 1];
    if (measureKeyframe !== void 0) {
      element.getValue(name, measureKeyframe).jump(measureKeyframe, false);
    }
  }
  measureEndState() {
    var _a;
    const { element, name, unresolvedKeyframes } = this;
    if (!element || !element.current)
      return;
    const value = element.getValue(name);
    value && value.jump(this.measuredOrigin, false);
    const finalKeyframeIndex = unresolvedKeyframes.length - 1;
    const finalKeyframe = unresolvedKeyframes[finalKeyframeIndex];
    unresolvedKeyframes[finalKeyframeIndex] = positionalValues[name](element.measureViewportBox(), window.getComputedStyle(element.current));
    if (finalKeyframe !== null && this.finalKeyframe === void 0) {
      this.finalKeyframe = finalKeyframe;
    }
    if ((_a = this.removedTransforms) === null || _a === void 0 ? void 0 : _a.length) {
      this.removedTransforms.forEach(([unsetTransformName, unsetTransformValue]) => {
        element.getValue(unsetTransformName).set(unsetTransformValue);
      });
    }
    this.resolveNoneKeyframes();
  }
}
const isAnimatable = (value, name) => {
  if (name === "zIndex")
    return false;
  if (typeof value === "number" || Array.isArray(value))
    return true;
  if (typeof value === "string" && // It's animatable if we have a string
  (complex.test(value) || value === "0") && // And it contains numbers and/or colors
  !value.startsWith("url(")) {
    return true;
  }
  return false;
};
function hasKeyframesChanged(keyframes2) {
  const current = keyframes2[0];
  if (keyframes2.length === 1)
    return true;
  for (let i2 = 0; i2 < keyframes2.length; i2++) {
    if (keyframes2[i2] !== current)
      return true;
  }
}
function canAnimate(keyframes2, name, type, velocity) {
  const originKeyframe = keyframes2[0];
  if (originKeyframe === null)
    return false;
  if (name === "display" || name === "visibility")
    return true;
  const targetKeyframe = keyframes2[keyframes2.length - 1];
  const isOriginAnimatable = isAnimatable(originKeyframe, name);
  const isTargetAnimatable = isAnimatable(targetKeyframe, name);
  warning(isOriginAnimatable === isTargetAnimatable, `You are trying to animate ${name} from "${originKeyframe}" to "${targetKeyframe}". ${originKeyframe} is not an animatable value - to enable this animation set ${originKeyframe} to a value animatable to ${targetKeyframe} via the \`style\` property.`);
  if (!isOriginAnimatable || !isTargetAnimatable) {
    return false;
  }
  return hasKeyframesChanged(keyframes2) || (type === "spring" || isGenerator(type)) && velocity;
}
const isNotNull = (value) => value !== null;
function getFinalKeyframe(keyframes2, { repeat, repeatType = "loop" }, finalKeyframe) {
  const resolvedKeyframes = keyframes2.filter(isNotNull);
  const index = repeat && repeatType !== "loop" && repeat % 2 === 1 ? 0 : resolvedKeyframes.length - 1;
  return !index || finalKeyframe === void 0 ? resolvedKeyframes[index] : finalKeyframe;
}
const MAX_RESOLVE_DELAY = 40;
class BaseAnimation {
  constructor({ autoplay = true, delay = 0, type = "keyframes", repeat = 0, repeatDelay = 0, repeatType = "loop", ...options }) {
    this.isStopped = false;
    this.hasAttemptedResolve = false;
    this.createdAt = time.now();
    this.options = {
      autoplay,
      delay,
      type,
      repeat,
      repeatDelay,
      repeatType,
      ...options
    };
    this.updateFinishedPromise();
  }
  /**
   * This method uses the createdAt and resolvedAt to calculate the
   * animation startTime. *Ideally*, we would use the createdAt time as t=0
   * as the following frame would then be the first frame of the animation in
   * progress, which would feel snappier.
   *
   * However, if there's a delay (main thread work) between the creation of
   * the animation and the first commited frame, we prefer to use resolvedAt
   * to avoid a sudden jump into the animation.
   */
  calcStartTime() {
    if (!this.resolvedAt)
      return this.createdAt;
    return this.resolvedAt - this.createdAt > MAX_RESOLVE_DELAY ? this.resolvedAt : this.createdAt;
  }
  /**
   * A getter for resolved data. If keyframes are not yet resolved, accessing
   * this.resolved will synchronously flush all pending keyframe resolvers.
   * This is a deoptimisation, but at its worst still batches read/writes.
   */
  get resolved() {
    if (!this._resolved && !this.hasAttemptedResolve) {
      flushKeyframeResolvers();
    }
    return this._resolved;
  }
  /**
   * A method to be called when the keyframes resolver completes. This method
   * will check if its possible to run the animation and, if not, skip it.
   * Otherwise, it will call initPlayback on the implementing class.
   */
  onKeyframesResolved(keyframes2, finalKeyframe) {
    this.resolvedAt = time.now();
    this.hasAttemptedResolve = true;
    const { name, type, velocity, delay, onComplete, onUpdate, isGenerator: isGenerator2 } = this.options;
    if (!isGenerator2 && !canAnimate(keyframes2, name, type, velocity)) {
      if (!delay) {
        onUpdate && onUpdate(getFinalKeyframe(keyframes2, this.options, finalKeyframe));
        onComplete && onComplete();
        this.resolveFinishedPromise();
        return;
      } else {
        this.options.duration = 0;
      }
    }
    const resolvedAnimation = this.initPlayback(keyframes2, finalKeyframe);
    if (resolvedAnimation === false)
      return;
    this._resolved = {
      keyframes: keyframes2,
      finalKeyframe,
      ...resolvedAnimation
    };
    this.onPostResolved();
  }
  onPostResolved() {
  }
  /**
   * Allows the returned animation to be awaited or promise-chained. Currently
   * resolves when the animation finishes at all but in a future update could/should
   * reject if its cancels.
   */
  then(resolve, reject) {
    return this.currentFinishedPromise.then(resolve, reject);
  }
  flatten() {
    this.options.type = "keyframes";
    this.options.ease = "linear";
  }
  updateFinishedPromise() {
    this.currentFinishedPromise = new Promise((resolve) => {
      this.resolveFinishedPromise = resolve;
    });
  }
}
const maxGeneratorDuration = 2e4;
function calcGeneratorDuration(generator) {
  let duration = 0;
  const timeStep = 50;
  let state = generator.next(duration);
  while (!state.done && duration < maxGeneratorDuration) {
    duration += timeStep;
    state = generator.next(duration);
  }
  return duration >= maxGeneratorDuration ? Infinity : duration;
}
const mixNumber$1 = (from, to, progress2) => {
  return from + (to - from) * progress2;
};
function hueToRgb(p, q, t) {
  if (t < 0)
    t += 1;
  if (t > 1)
    t -= 1;
  if (t < 1 / 6)
    return p + (q - p) * 6 * t;
  if (t < 1 / 2)
    return q;
  if (t < 2 / 3)
    return p + (q - p) * (2 / 3 - t) * 6;
  return p;
}
function hslaToRgba({ hue, saturation, lightness, alpha: alpha2 }) {
  hue /= 360;
  saturation /= 100;
  lightness /= 100;
  let red = 0;
  let green = 0;
  let blue = 0;
  if (!saturation) {
    red = green = blue = lightness;
  } else {
    const q = lightness < 0.5 ? lightness * (1 + saturation) : lightness + saturation - lightness * saturation;
    const p = 2 * lightness - q;
    red = hueToRgb(p, q, hue + 1 / 3);
    green = hueToRgb(p, q, hue);
    blue = hueToRgb(p, q, hue - 1 / 3);
  }
  return {
    red: Math.round(red * 255),
    green: Math.round(green * 255),
    blue: Math.round(blue * 255),
    alpha: alpha2
  };
}
function mixImmediate(a, b) {
  return (p) => p > 0 ? b : a;
}
const mixLinearColor = (from, to, v) => {
  const fromExpo = from * from;
  const expo = v * (to * to - fromExpo) + fromExpo;
  return expo < 0 ? 0 : Math.sqrt(expo);
};
const colorTypes = [hex, rgba, hsla];
const getColorType = (v) => colorTypes.find((type) => type.test(v));
function asRGBA(color2) {
  const type = getColorType(color2);
  warning(Boolean(type), `'${color2}' is not an animatable color. Use the equivalent color code instead.`);
  if (!Boolean(type))
    return false;
  let model = type.parse(color2);
  if (type === hsla) {
    model = hslaToRgba(model);
  }
  return model;
}
const mixColor = (from, to) => {
  const fromRGBA = asRGBA(from);
  const toRGBA = asRGBA(to);
  if (!fromRGBA || !toRGBA) {
    return mixImmediate(from, to);
  }
  const blended = { ...fromRGBA };
  return (v) => {
    blended.red = mixLinearColor(fromRGBA.red, toRGBA.red, v);
    blended.green = mixLinearColor(fromRGBA.green, toRGBA.green, v);
    blended.blue = mixLinearColor(fromRGBA.blue, toRGBA.blue, v);
    blended.alpha = mixNumber$1(fromRGBA.alpha, toRGBA.alpha, v);
    return rgba.transform(blended);
  };
};
const combineFunctions = (a, b) => (v) => b(a(v));
const pipe = (...transformers) => transformers.reduce(combineFunctions);
const invisibleValues = /* @__PURE__ */ new Set(["none", "hidden"]);
function mixVisibility(origin, target) {
  if (invisibleValues.has(origin)) {
    return (p) => p <= 0 ? origin : target;
  } else {
    return (p) => p >= 1 ? target : origin;
  }
}
function mixNumber(a, b) {
  return (p) => mixNumber$1(a, b, p);
}
function getMixer$1(a) {
  if (typeof a === "number") {
    return mixNumber;
  } else if (typeof a === "string") {
    return isCSSVariableToken(a) ? mixImmediate : color.test(a) ? mixColor : mixComplex;
  } else if (Array.isArray(a)) {
    return mixArray;
  } else if (typeof a === "object") {
    return color.test(a) ? mixColor : mixObject;
  }
  return mixImmediate;
}
function mixArray(a, b) {
  const output = [...a];
  const numValues = output.length;
  const blendValue = a.map((v, i2) => getMixer$1(v)(v, b[i2]));
  return (p) => {
    for (let i2 = 0; i2 < numValues; i2++) {
      output[i2] = blendValue[i2](p);
    }
    return output;
  };
}
function mixObject(a, b) {
  const output = { ...a, ...b };
  const blendValue = {};
  for (const key in output) {
    if (a[key] !== void 0 && b[key] !== void 0) {
      blendValue[key] = getMixer$1(a[key])(a[key], b[key]);
    }
  }
  return (v) => {
    for (const key in blendValue) {
      output[key] = blendValue[key](v);
    }
    return output;
  };
}
function matchOrder(origin, target) {
  var _a;
  const orderedOrigin = [];
  const pointers = { color: 0, var: 0, number: 0 };
  for (let i2 = 0; i2 < target.values.length; i2++) {
    const type = target.types[i2];
    const originIndex = origin.indexes[type][pointers[type]];
    const originValue = (_a = origin.values[originIndex]) !== null && _a !== void 0 ? _a : 0;
    orderedOrigin[i2] = originValue;
    pointers[type]++;
  }
  return orderedOrigin;
}
const mixComplex = (origin, target) => {
  const template = complex.createTransformer(target);
  const originStats = analyseComplexValue(origin);
  const targetStats = analyseComplexValue(target);
  const canInterpolate = originStats.indexes.var.length === targetStats.indexes.var.length && originStats.indexes.color.length === targetStats.indexes.color.length && originStats.indexes.number.length >= targetStats.indexes.number.length;
  if (canInterpolate) {
    if (invisibleValues.has(origin) && !targetStats.values.length || invisibleValues.has(target) && !originStats.values.length) {
      return mixVisibility(origin, target);
    }
    return pipe(mixArray(matchOrder(originStats, targetStats), targetStats.values), template);
  } else {
    warning(true, `Complex values '${origin}' and '${target}' too different to mix. Ensure all colors are of the same type, and that each contains the same quantity of number and color values. Falling back to instant transition.`);
    return mixImmediate(origin, target);
  }
};
function mix(from, to, p) {
  if (typeof from === "number" && typeof to === "number" && typeof p === "number") {
    return mixNumber$1(from, to, p);
  }
  const mixer = getMixer$1(from);
  return mixer(from, to);
}
const velocitySampleDuration = 5;
function calcGeneratorVelocity(resolveValue, t, current) {
  const prevT = Math.max(t - velocitySampleDuration, 0);
  return velocityPerSecond(current - resolveValue(prevT), t - prevT);
}
const springDefaults = {
  // Default spring physics
  stiffness: 100,
  damping: 10,
  mass: 1,
  velocity: 0,
  // Default duration/bounce-based options
  duration: 800,
  // in ms
  bounce: 0.3,
  visualDuration: 0.3,
  // in seconds
  // Rest thresholds
  restSpeed: {
    granular: 0.01,
    default: 2
  },
  restDelta: {
    granular: 5e-3,
    default: 0.5
  },
  // Limits
  minDuration: 0.01,
  // in seconds
  maxDuration: 10,
  // in seconds
  minDamping: 0.05,
  maxDamping: 1
};
const safeMin = 1e-3;
function findSpring({ duration = springDefaults.duration, bounce = springDefaults.bounce, velocity = springDefaults.velocity, mass = springDefaults.mass }) {
  let envelope;
  let derivative;
  warning(duration <= /* @__PURE__ */ secondsToMilliseconds(springDefaults.maxDuration), "Spring duration must be 10 seconds or less");
  let dampingRatio = 1 - bounce;
  dampingRatio = clamp(springDefaults.minDamping, springDefaults.maxDamping, dampingRatio);
  duration = clamp(springDefaults.minDuration, springDefaults.maxDuration, /* @__PURE__ */ millisecondsToSeconds(duration));
  if (dampingRatio < 1) {
    envelope = (undampedFreq2) => {
      const exponentialDecay = undampedFreq2 * dampingRatio;
      const delta = exponentialDecay * duration;
      const a = exponentialDecay - velocity;
      const b = calcAngularFreq(undampedFreq2, dampingRatio);
      const c = Math.exp(-delta);
      return safeMin - a / b * c;
    };
    derivative = (undampedFreq2) => {
      const exponentialDecay = undampedFreq2 * dampingRatio;
      const delta = exponentialDecay * duration;
      const d = delta * velocity + velocity;
      const e = Math.pow(dampingRatio, 2) * Math.pow(undampedFreq2, 2) * duration;
      const f = Math.exp(-delta);
      const g = calcAngularFreq(Math.pow(undampedFreq2, 2), dampingRatio);
      const factor = -envelope(undampedFreq2) + safeMin > 0 ? -1 : 1;
      return factor * ((d - e) * f) / g;
    };
  } else {
    envelope = (undampedFreq2) => {
      const a = Math.exp(-undampedFreq2 * duration);
      const b = (undampedFreq2 - velocity) * duration + 1;
      return -safeMin + a * b;
    };
    derivative = (undampedFreq2) => {
      const a = Math.exp(-undampedFreq2 * duration);
      const b = (velocity - undampedFreq2) * (duration * duration);
      return a * b;
    };
  }
  const initialGuess = 5 / duration;
  const undampedFreq = approximateRoot(envelope, derivative, initialGuess);
  duration = /* @__PURE__ */ secondsToMilliseconds(duration);
  if (isNaN(undampedFreq)) {
    return {
      stiffness: springDefaults.stiffness,
      damping: springDefaults.damping,
      duration
    };
  } else {
    const stiffness = Math.pow(undampedFreq, 2) * mass;
    return {
      stiffness,
      damping: dampingRatio * 2 * Math.sqrt(mass * stiffness),
      duration
    };
  }
}
const rootIterations = 12;
function approximateRoot(envelope, derivative, initialGuess) {
  let result = initialGuess;
  for (let i2 = 1; i2 < rootIterations; i2++) {
    result = result - envelope(result) / derivative(result);
  }
  return result;
}
function calcAngularFreq(undampedFreq, dampingRatio) {
  return undampedFreq * Math.sqrt(1 - dampingRatio * dampingRatio);
}
const durationKeys = ["duration", "bounce"];
const physicsKeys = ["stiffness", "damping", "mass"];
function isSpringType(options, keys2) {
  return keys2.some((key) => options[key] !== void 0);
}
function getSpringOptions(options) {
  let springOptions = {
    velocity: springDefaults.velocity,
    stiffness: springDefaults.stiffness,
    damping: springDefaults.damping,
    mass: springDefaults.mass,
    isResolvedFromDuration: false,
    ...options
  };
  if (!isSpringType(options, physicsKeys) && isSpringType(options, durationKeys)) {
    if (options.visualDuration) {
      const visualDuration = options.visualDuration;
      const root = 2 * Math.PI / (visualDuration * 1.2);
      const stiffness = root * root;
      const damping = 2 * clamp(0.05, 1, 1 - (options.bounce || 0)) * Math.sqrt(stiffness);
      springOptions = {
        ...springOptions,
        mass: springDefaults.mass,
        stiffness,
        damping
      };
    } else {
      const derived = findSpring(options);
      springOptions = {
        ...springOptions,
        ...derived,
        mass: springDefaults.mass
      };
      springOptions.isResolvedFromDuration = true;
    }
  }
  return springOptions;
}
function spring(optionsOrVisualDuration = springDefaults.visualDuration, bounce = springDefaults.bounce) {
  const options = typeof optionsOrVisualDuration !== "object" ? {
    visualDuration: optionsOrVisualDuration,
    keyframes: [0, 1],
    bounce
  } : optionsOrVisualDuration;
  let { restSpeed, restDelta } = options;
  const origin = options.keyframes[0];
  const target = options.keyframes[options.keyframes.length - 1];
  const state = { done: false, value: origin };
  const { stiffness, damping, mass, duration, velocity, isResolvedFromDuration } = getSpringOptions({
    ...options,
    velocity: -/* @__PURE__ */ millisecondsToSeconds(options.velocity || 0)
  });
  const initialVelocity = velocity || 0;
  const dampingRatio = damping / (2 * Math.sqrt(stiffness * mass));
  const initialDelta = target - origin;
  const undampedAngularFreq = /* @__PURE__ */ millisecondsToSeconds(Math.sqrt(stiffness / mass));
  const isGranularScale = Math.abs(initialDelta) < 5;
  restSpeed || (restSpeed = isGranularScale ? springDefaults.restSpeed.granular : springDefaults.restSpeed.default);
  restDelta || (restDelta = isGranularScale ? springDefaults.restDelta.granular : springDefaults.restDelta.default);
  let resolveSpring;
  if (dampingRatio < 1) {
    const angularFreq = calcAngularFreq(undampedAngularFreq, dampingRatio);
    resolveSpring = (t) => {
      const envelope = Math.exp(-dampingRatio * undampedAngularFreq * t);
      return target - envelope * ((initialVelocity + dampingRatio * undampedAngularFreq * initialDelta) / angularFreq * Math.sin(angularFreq * t) + initialDelta * Math.cos(angularFreq * t));
    };
  } else if (dampingRatio === 1) {
    resolveSpring = (t) => target - Math.exp(-undampedAngularFreq * t) * (initialDelta + (initialVelocity + undampedAngularFreq * initialDelta) * t);
  } else {
    const dampedAngularFreq = undampedAngularFreq * Math.sqrt(dampingRatio * dampingRatio - 1);
    resolveSpring = (t) => {
      const envelope = Math.exp(-dampingRatio * undampedAngularFreq * t);
      const freqForT = Math.min(dampedAngularFreq * t, 300);
      return target - envelope * ((initialVelocity + dampingRatio * undampedAngularFreq * initialDelta) * Math.sinh(freqForT) + dampedAngularFreq * initialDelta * Math.cosh(freqForT)) / dampedAngularFreq;
    };
  }
  const generator = {
    calculatedDuration: isResolvedFromDuration ? duration || null : null,
    next: (t) => {
      const current = resolveSpring(t);
      if (!isResolvedFromDuration) {
        let currentVelocity = 0;
        if (dampingRatio < 1) {
          currentVelocity = t === 0 ? /* @__PURE__ */ secondsToMilliseconds(initialVelocity) : calcGeneratorVelocity(resolveSpring, t, current);
        }
        const isBelowVelocityThreshold = Math.abs(currentVelocity) <= restSpeed;
        const isBelowDisplacementThreshold = Math.abs(target - current) <= restDelta;
        state.done = isBelowVelocityThreshold && isBelowDisplacementThreshold;
      } else {
        state.done = t >= duration;
      }
      state.value = state.done ? target : current;
      return state;
    },
    toString: () => {
      const calculatedDuration = Math.min(calcGeneratorDuration(generator), maxGeneratorDuration);
      const easing = generateLinearEasing((progress2) => generator.next(calculatedDuration * progress2).value, calculatedDuration, 30);
      return calculatedDuration + "ms " + easing;
    }
  };
  return generator;
}
function inertia({ keyframes: keyframes2, velocity = 0, power = 0.8, timeConstant = 325, bounceDamping = 10, bounceStiffness = 500, modifyTarget, min, max, restDelta = 0.5, restSpeed }) {
  const origin = keyframes2[0];
  const state = {
    done: false,
    value: origin
  };
  const isOutOfBounds = (v) => min !== void 0 && v < min || max !== void 0 && v > max;
  const nearestBoundary = (v) => {
    if (min === void 0)
      return max;
    if (max === void 0)
      return min;
    return Math.abs(min - v) < Math.abs(max - v) ? min : max;
  };
  let amplitude = power * velocity;
  const ideal = origin + amplitude;
  const target = modifyTarget === void 0 ? ideal : modifyTarget(ideal);
  if (target !== ideal)
    amplitude = target - origin;
  const calcDelta = (t) => -amplitude * Math.exp(-t / timeConstant);
  const calcLatest = (t) => target + calcDelta(t);
  const applyFriction = (t) => {
    const delta = calcDelta(t);
    const latest = calcLatest(t);
    state.done = Math.abs(delta) <= restDelta;
    state.value = state.done ? target : latest;
  };
  let timeReachedBoundary;
  let spring$1;
  const checkCatchBoundary = (t) => {
    if (!isOutOfBounds(state.value))
      return;
    timeReachedBoundary = t;
    spring$1 = spring({
      keyframes: [state.value, nearestBoundary(state.value)],
      velocity: calcGeneratorVelocity(calcLatest, t, state.value),
      // TODO: This should be passing * 1000
      damping: bounceDamping,
      stiffness: bounceStiffness,
      restDelta,
      restSpeed
    });
  };
  checkCatchBoundary(0);
  return {
    calculatedDuration: null,
    next: (t) => {
      let hasUpdatedFrame = false;
      if (!spring$1 && timeReachedBoundary === void 0) {
        hasUpdatedFrame = true;
        applyFriction(t);
        checkCatchBoundary(t);
      }
      if (timeReachedBoundary !== void 0 && t >= timeReachedBoundary) {
        return spring$1.next(t - timeReachedBoundary);
      } else {
        !hasUpdatedFrame && applyFriction(t);
        return state;
      }
    }
  };
}
const easeIn = /* @__PURE__ */ cubicBezier(0.42, 0, 1, 1);
const easeOut = /* @__PURE__ */ cubicBezier(0, 0, 0.58, 1);
const easeInOut = /* @__PURE__ */ cubicBezier(0.42, 0, 0.58, 1);
const isEasingArray = (ease2) => {
  return Array.isArray(ease2) && typeof ease2[0] !== "number";
};
const easingLookup = {
  linear: noop,
  easeIn,
  easeInOut,
  easeOut,
  circIn,
  circInOut,
  circOut,
  backIn,
  backInOut,
  backOut,
  anticipate
};
const easingDefinitionToFunction = (definition) => {
  if (isBezierDefinition(definition)) {
    invariant(definition.length === 4, `Cubic bezier arrays must contain four numerical values.`);
    const [x1, y1, x2, y2] = definition;
    return cubicBezier(x1, y1, x2, y2);
  } else if (typeof definition === "string") {
    invariant(easingLookup[definition] !== void 0, `Invalid easing type '${definition}'`);
    return easingLookup[definition];
  }
  return definition;
};
function createMixers(output, ease2, customMixer) {
  const mixers = [];
  const mixerFactory = customMixer || mix;
  const numMixers = output.length - 1;
  for (let i2 = 0; i2 < numMixers; i2++) {
    let mixer = mixerFactory(output[i2], output[i2 + 1]);
    if (ease2) {
      const easingFunction = Array.isArray(ease2) ? ease2[i2] || noop : ease2;
      mixer = pipe(easingFunction, mixer);
    }
    mixers.push(mixer);
  }
  return mixers;
}
function interpolate(input, output, { clamp: isClamp = true, ease: ease2, mixer } = {}) {
  const inputLength = input.length;
  invariant(inputLength === output.length, "Both input and output ranges must be the same length");
  if (inputLength === 1)
    return () => output[0];
  if (inputLength === 2 && output[0] === output[1])
    return () => output[1];
  const isZeroDeltaRange = input[0] === input[1];
  if (input[0] > input[inputLength - 1]) {
    input = [...input].reverse();
    output = [...output].reverse();
  }
  const mixers = createMixers(output, ease2, mixer);
  const numMixers = mixers.length;
  const interpolator = (v) => {
    if (isZeroDeltaRange && v < input[0])
      return output[0];
    let i2 = 0;
    if (numMixers > 1) {
      for (; i2 < input.length - 2; i2++) {
        if (v < input[i2 + 1])
          break;
      }
    }
    const progressInRange = /* @__PURE__ */ progress(input[i2], input[i2 + 1], v);
    return mixers[i2](progressInRange);
  };
  return isClamp ? (v) => interpolator(clamp(input[0], input[inputLength - 1], v)) : interpolator;
}
function fillOffset(offset, remaining) {
  const min = offset[offset.length - 1];
  for (let i2 = 1; i2 <= remaining; i2++) {
    const offsetProgress = /* @__PURE__ */ progress(0, remaining, i2);
    offset.push(mixNumber$1(min, 1, offsetProgress));
  }
}
function defaultOffset$1(arr) {
  const offset = [0];
  fillOffset(offset, arr.length - 1);
  return offset;
}
function convertOffsetToTimes(offset, duration) {
  return offset.map((o) => o * duration);
}
function defaultEasing(values, easing) {
  return values.map(() => easing || easeInOut).splice(0, values.length - 1);
}
function keyframes({ duration = 300, keyframes: keyframeValues, times, ease: ease2 = "easeInOut" }) {
  const easingFunctions = isEasingArray(ease2) ? ease2.map(easingDefinitionToFunction) : easingDefinitionToFunction(ease2);
  const state = {
    done: false,
    value: keyframeValues[0]
  };
  const absoluteTimes = convertOffsetToTimes(
    // Only use the provided offsets if they're the correct length
    // TODO Maybe we should warn here if there's a length mismatch
    times && times.length === keyframeValues.length ? times : defaultOffset$1(keyframeValues),
    duration
  );
  const mapTimeToKeyframe = interpolate(absoluteTimes, keyframeValues, {
    ease: Array.isArray(easingFunctions) ? easingFunctions : defaultEasing(keyframeValues, easingFunctions)
  });
  return {
    calculatedDuration: duration,
    next: (t) => {
      state.value = mapTimeToKeyframe(t);
      state.done = t >= duration;
      return state;
    }
  };
}
const frameloopDriver = (update) => {
  const passTimestamp = ({ timestamp }) => update(timestamp);
  return {
    start: () => frame.update(passTimestamp, true),
    stop: () => cancelFrame(passTimestamp),
    /**
     * If we're processing this frame we can use the
     * framelocked timestamp to keep things in sync.
     */
    now: () => frameData.isProcessing ? frameData.timestamp : time.now()
  };
};
const generators = {
  decay: inertia,
  inertia,
  tween: keyframes,
  keyframes,
  spring
};
const percentToProgress = (percent2) => percent2 / 100;
class MainThreadAnimation extends BaseAnimation {
  constructor(options) {
    super(options);
    this.holdTime = null;
    this.cancelTime = null;
    this.currentTime = 0;
    this.playbackSpeed = 1;
    this.pendingPlayState = "running";
    this.startTime = null;
    this.state = "idle";
    this.stop = () => {
      this.resolver.cancel();
      this.isStopped = true;
      if (this.state === "idle")
        return;
      this.teardown();
      const { onStop } = this.options;
      onStop && onStop();
    };
    const { name, motionValue: motionValue2, element, keyframes: keyframes2 } = this.options;
    const KeyframeResolver$1 = (element === null || element === void 0 ? void 0 : element.KeyframeResolver) || KeyframeResolver;
    const onResolved = (resolvedKeyframes, finalKeyframe) => this.onKeyframesResolved(resolvedKeyframes, finalKeyframe);
    this.resolver = new KeyframeResolver$1(keyframes2, onResolved, name, motionValue2, element);
    this.resolver.scheduleResolve();
  }
  flatten() {
    super.flatten();
    if (this._resolved) {
      Object.assign(this._resolved, this.initPlayback(this._resolved.keyframes));
    }
  }
  initPlayback(keyframes$1) {
    const { type = "keyframes", repeat = 0, repeatDelay = 0, repeatType, velocity = 0 } = this.options;
    const generatorFactory = isGenerator(type) ? type : generators[type] || keyframes;
    let mapPercentToKeyframes;
    let mirroredGenerator;
    if (generatorFactory !== keyframes && typeof keyframes$1[0] !== "number") {
      if (process.env.NODE_ENV !== "production") {
        invariant(keyframes$1.length === 2, `Only two keyframes currently supported with spring and inertia animations. Trying to animate ${keyframes$1}`);
      }
      mapPercentToKeyframes = pipe(percentToProgress, mix(keyframes$1[0], keyframes$1[1]));
      keyframes$1 = [0, 100];
    }
    const generator = generatorFactory({ ...this.options, keyframes: keyframes$1 });
    if (repeatType === "mirror") {
      mirroredGenerator = generatorFactory({
        ...this.options,
        keyframes: [...keyframes$1].reverse(),
        velocity: -velocity
      });
    }
    if (generator.calculatedDuration === null) {
      generator.calculatedDuration = calcGeneratorDuration(generator);
    }
    const { calculatedDuration } = generator;
    const resolvedDuration = calculatedDuration + repeatDelay;
    const totalDuration = resolvedDuration * (repeat + 1) - repeatDelay;
    return {
      generator,
      mirroredGenerator,
      mapPercentToKeyframes,
      calculatedDuration,
      resolvedDuration,
      totalDuration
    };
  }
  onPostResolved() {
    const { autoplay = true } = this.options;
    this.play();
    if (this.pendingPlayState === "paused" || !autoplay) {
      this.pause();
    } else {
      this.state = this.pendingPlayState;
    }
  }
  tick(timestamp, sample = false) {
    const { resolved } = this;
    if (!resolved) {
      const { keyframes: keyframes3 } = this.options;
      return { done: true, value: keyframes3[keyframes3.length - 1] };
    }
    const { finalKeyframe, generator, mirroredGenerator, mapPercentToKeyframes, keyframes: keyframes2, calculatedDuration, totalDuration, resolvedDuration } = resolved;
    if (this.startTime === null)
      return generator.next(0);
    const { delay, repeat, repeatType, repeatDelay, onUpdate } = this.options;
    if (this.speed > 0) {
      this.startTime = Math.min(this.startTime, timestamp);
    } else if (this.speed < 0) {
      this.startTime = Math.min(timestamp - totalDuration / this.speed, this.startTime);
    }
    if (sample) {
      this.currentTime = timestamp;
    } else if (this.holdTime !== null) {
      this.currentTime = this.holdTime;
    } else {
      this.currentTime = Math.round(timestamp - this.startTime) * this.speed;
    }
    const timeWithoutDelay = this.currentTime - delay * (this.speed >= 0 ? 1 : -1);
    const isInDelayPhase = this.speed >= 0 ? timeWithoutDelay < 0 : timeWithoutDelay > totalDuration;
    this.currentTime = Math.max(timeWithoutDelay, 0);
    if (this.state === "finished" && this.holdTime === null) {
      this.currentTime = totalDuration;
    }
    let elapsed = this.currentTime;
    let frameGenerator = generator;
    if (repeat) {
      const progress2 = Math.min(this.currentTime, totalDuration) / resolvedDuration;
      let currentIteration = Math.floor(progress2);
      let iterationProgress = progress2 % 1;
      if (!iterationProgress && progress2 >= 1) {
        iterationProgress = 1;
      }
      iterationProgress === 1 && currentIteration--;
      currentIteration = Math.min(currentIteration, repeat + 1);
      const isOddIteration = Boolean(currentIteration % 2);
      if (isOddIteration) {
        if (repeatType === "reverse") {
          iterationProgress = 1 - iterationProgress;
          if (repeatDelay) {
            iterationProgress -= repeatDelay / resolvedDuration;
          }
        } else if (repeatType === "mirror") {
          frameGenerator = mirroredGenerator;
        }
      }
      elapsed = clamp(0, 1, iterationProgress) * resolvedDuration;
    }
    const state = isInDelayPhase ? { done: false, value: keyframes2[0] } : frameGenerator.next(elapsed);
    if (mapPercentToKeyframes) {
      state.value = mapPercentToKeyframes(state.value);
    }
    let { done } = state;
    if (!isInDelayPhase && calculatedDuration !== null) {
      done = this.speed >= 0 ? this.currentTime >= totalDuration : this.currentTime <= 0;
    }
    const isAnimationFinished = this.holdTime === null && (this.state === "finished" || this.state === "running" && done);
    if (isAnimationFinished && finalKeyframe !== void 0) {
      state.value = getFinalKeyframe(keyframes2, this.options, finalKeyframe);
    }
    if (onUpdate) {
      onUpdate(state.value);
    }
    if (isAnimationFinished) {
      this.finish();
    }
    return state;
  }
  get duration() {
    const { resolved } = this;
    return resolved ? /* @__PURE__ */ millisecondsToSeconds(resolved.calculatedDuration) : 0;
  }
  get time() {
    return /* @__PURE__ */ millisecondsToSeconds(this.currentTime);
  }
  set time(newTime) {
    newTime = /* @__PURE__ */ secondsToMilliseconds(newTime);
    this.currentTime = newTime;
    if (this.holdTime !== null || this.speed === 0) {
      this.holdTime = newTime;
    } else if (this.driver) {
      this.startTime = this.driver.now() - newTime / this.speed;
    }
  }
  get speed() {
    return this.playbackSpeed;
  }
  set speed(newSpeed) {
    const hasChanged = this.playbackSpeed !== newSpeed;
    this.playbackSpeed = newSpeed;
    if (hasChanged) {
      this.time = /* @__PURE__ */ millisecondsToSeconds(this.currentTime);
    }
  }
  play() {
    if (!this.resolver.isScheduled) {
      this.resolver.resume();
    }
    if (!this._resolved) {
      this.pendingPlayState = "running";
      return;
    }
    if (this.isStopped)
      return;
    const { driver = frameloopDriver, onPlay, startTime } = this.options;
    if (!this.driver) {
      this.driver = driver((timestamp) => this.tick(timestamp));
    }
    onPlay && onPlay();
    const now2 = this.driver.now();
    if (this.holdTime !== null) {
      this.startTime = now2 - this.holdTime;
    } else if (!this.startTime) {
      this.startTime = startTime !== null && startTime !== void 0 ? startTime : this.calcStartTime();
    } else if (this.state === "finished") {
      this.startTime = now2;
    }
    if (this.state === "finished") {
      this.updateFinishedPromise();
    }
    this.cancelTime = this.startTime;
    this.holdTime = null;
    this.state = "running";
    this.driver.start();
  }
  pause() {
    var _a;
    if (!this._resolved) {
      this.pendingPlayState = "paused";
      return;
    }
    this.state = "paused";
    this.holdTime = (_a = this.currentTime) !== null && _a !== void 0 ? _a : 0;
  }
  complete() {
    if (this.state !== "running") {
      this.play();
    }
    this.pendingPlayState = this.state = "finished";
    this.holdTime = null;
  }
  finish() {
    this.teardown();
    this.state = "finished";
    const { onComplete } = this.options;
    onComplete && onComplete();
  }
  cancel() {
    if (this.cancelTime !== null) {
      this.tick(this.cancelTime);
    }
    this.teardown();
    this.updateFinishedPromise();
  }
  teardown() {
    this.state = "idle";
    this.stopDriver();
    this.resolveFinishedPromise();
    this.updateFinishedPromise();
    this.startTime = this.cancelTime = null;
    this.resolver.cancel();
  }
  stopDriver() {
    if (!this.driver)
      return;
    this.driver.stop();
    this.driver = void 0;
  }
  sample(time2) {
    this.startTime = 0;
    return this.tick(time2, true);
  }
}
function animateValue(options) {
  return new MainThreadAnimation(options);
}
const acceleratedValues = /* @__PURE__ */ new Set([
  "opacity",
  "clipPath",
  "filter",
  "transform"
  // TODO: Can be accelerated but currently disabled until https://issues.chromium.org/issues/41491098 is resolved
  // or until we implement support for linear() easing.
  // "background-color"
]);
function startWaapiAnimation(element, valueName, keyframes2, { delay = 0, duration = 300, repeat = 0, repeatType = "loop", ease: ease2 = "easeInOut", times } = {}) {
  const keyframeOptions = { [valueName]: keyframes2 };
  if (times)
    keyframeOptions.offset = times;
  const easing = mapEasingToNativeEasing(ease2, duration);
  if (Array.isArray(easing))
    keyframeOptions.easing = easing;
  return element.animate(keyframeOptions, {
    delay,
    duration,
    easing: !Array.isArray(easing) ? easing : "linear",
    fill: "both",
    iterations: repeat + 1,
    direction: repeatType === "reverse" ? "alternate" : "normal"
  });
}
const supportsWaapi = /* @__PURE__ */ memo(() => Object.hasOwnProperty.call(Element.prototype, "animate"));
const sampleDelta = 10;
const maxDuration = 2e4;
function requiresPregeneratedKeyframes(options) {
  return isGenerator(options.type) || options.type === "spring" || !isWaapiSupportedEasing(options.ease);
}
function pregenerateKeyframes(keyframes2, options) {
  const sampleAnimation = new MainThreadAnimation({
    ...options,
    keyframes: keyframes2,
    repeat: 0,
    delay: 0,
    isGenerator: true
  });
  let state = { done: false, value: keyframes2[0] };
  const pregeneratedKeyframes = [];
  let t = 0;
  while (!state.done && t < maxDuration) {
    state = sampleAnimation.sample(t);
    pregeneratedKeyframes.push(state.value);
    t += sampleDelta;
  }
  return {
    times: void 0,
    keyframes: pregeneratedKeyframes,
    duration: t - sampleDelta,
    ease: "linear"
  };
}
const unsupportedEasingFunctions = {
  anticipate,
  backInOut,
  circInOut
};
function isUnsupportedEase(key) {
  return key in unsupportedEasingFunctions;
}
class AcceleratedAnimation extends BaseAnimation {
  constructor(options) {
    super(options);
    const { name, motionValue: motionValue2, element, keyframes: keyframes2 } = this.options;
    this.resolver = new DOMKeyframesResolver(keyframes2, (resolvedKeyframes, finalKeyframe) => this.onKeyframesResolved(resolvedKeyframes, finalKeyframe), name, motionValue2, element);
    this.resolver.scheduleResolve();
  }
  initPlayback(keyframes2, finalKeyframe) {
    let { duration = 300, times, ease: ease2, type, motionValue: motionValue2, name, startTime } = this.options;
    if (!motionValue2.owner || !motionValue2.owner.current) {
      return false;
    }
    if (typeof ease2 === "string" && supportsLinearEasing() && isUnsupportedEase(ease2)) {
      ease2 = unsupportedEasingFunctions[ease2];
    }
    if (requiresPregeneratedKeyframes(this.options)) {
      const { onComplete, onUpdate, motionValue: motionValue3, element, ...options } = this.options;
      const pregeneratedAnimation = pregenerateKeyframes(keyframes2, options);
      keyframes2 = pregeneratedAnimation.keyframes;
      if (keyframes2.length === 1) {
        keyframes2[1] = keyframes2[0];
      }
      duration = pregeneratedAnimation.duration;
      times = pregeneratedAnimation.times;
      ease2 = pregeneratedAnimation.ease;
      type = "keyframes";
    }
    const animation = startWaapiAnimation(motionValue2.owner.current, name, keyframes2, { ...this.options, duration, times, ease: ease2 });
    animation.startTime = startTime !== null && startTime !== void 0 ? startTime : this.calcStartTime();
    if (this.pendingTimeline) {
      attachTimeline(animation, this.pendingTimeline);
      this.pendingTimeline = void 0;
    } else {
      animation.onfinish = () => {
        const { onComplete } = this.options;
        motionValue2.set(getFinalKeyframe(keyframes2, this.options, finalKeyframe));
        onComplete && onComplete();
        this.cancel();
        this.resolveFinishedPromise();
      };
    }
    return {
      animation,
      duration,
      times,
      type,
      ease: ease2,
      keyframes: keyframes2
    };
  }
  get duration() {
    const { resolved } = this;
    if (!resolved)
      return 0;
    const { duration } = resolved;
    return /* @__PURE__ */ millisecondsToSeconds(duration);
  }
  get time() {
    const { resolved } = this;
    if (!resolved)
      return 0;
    const { animation } = resolved;
    return /* @__PURE__ */ millisecondsToSeconds(animation.currentTime || 0);
  }
  set time(newTime) {
    const { resolved } = this;
    if (!resolved)
      return;
    const { animation } = resolved;
    animation.currentTime = /* @__PURE__ */ secondsToMilliseconds(newTime);
  }
  get speed() {
    const { resolved } = this;
    if (!resolved)
      return 1;
    const { animation } = resolved;
    return animation.playbackRate;
  }
  set speed(newSpeed) {
    const { resolved } = this;
    if (!resolved)
      return;
    const { animation } = resolved;
    animation.playbackRate = newSpeed;
  }
  get state() {
    const { resolved } = this;
    if (!resolved)
      return "idle";
    const { animation } = resolved;
    return animation.playState;
  }
  get startTime() {
    const { resolved } = this;
    if (!resolved)
      return null;
    const { animation } = resolved;
    return animation.startTime;
  }
  /**
   * Replace the default DocumentTimeline with another AnimationTimeline.
   * Currently used for scroll animations.
   */
  attachTimeline(timeline) {
    if (!this._resolved) {
      this.pendingTimeline = timeline;
    } else {
      const { resolved } = this;
      if (!resolved)
        return noop;
      const { animation } = resolved;
      attachTimeline(animation, timeline);
    }
    return noop;
  }
  play() {
    if (this.isStopped)
      return;
    const { resolved } = this;
    if (!resolved)
      return;
    const { animation } = resolved;
    if (animation.playState === "finished") {
      this.updateFinishedPromise();
    }
    animation.play();
  }
  pause() {
    const { resolved } = this;
    if (!resolved)
      return;
    const { animation } = resolved;
    animation.pause();
  }
  stop() {
    this.resolver.cancel();
    this.isStopped = true;
    if (this.state === "idle")
      return;
    this.resolveFinishedPromise();
    this.updateFinishedPromise();
    const { resolved } = this;
    if (!resolved)
      return;
    const { animation, keyframes: keyframes2, duration, type, ease: ease2, times } = resolved;
    if (animation.playState === "idle" || animation.playState === "finished") {
      return;
    }
    if (this.time) {
      const { motionValue: motionValue2, onUpdate, onComplete, element, ...options } = this.options;
      const sampleAnimation = new MainThreadAnimation({
        ...options,
        keyframes: keyframes2,
        duration,
        type,
        ease: ease2,
        times,
        isGenerator: true
      });
      const sampleTime = /* @__PURE__ */ secondsToMilliseconds(this.time);
      motionValue2.setWithVelocity(sampleAnimation.sample(sampleTime - sampleDelta).value, sampleAnimation.sample(sampleTime).value, sampleDelta);
    }
    const { onStop } = this.options;
    onStop && onStop();
    this.cancel();
  }
  complete() {
    const { resolved } = this;
    if (!resolved)
      return;
    resolved.animation.finish();
  }
  cancel() {
    const { resolved } = this;
    if (!resolved)
      return;
    resolved.animation.cancel();
  }
  static supports(options) {
    const { motionValue: motionValue2, name, repeatDelay, repeatType, damping, type } = options;
    if (!motionValue2 || !motionValue2.owner || !(motionValue2.owner.current instanceof HTMLElement)) {
      return false;
    }
    const { onUpdate, transformTemplate } = motionValue2.owner.getProps();
    return supportsWaapi() && name && acceleratedValues.has(name) && /**
     * If we're outputting values to onUpdate then we can't use WAAPI as there's
     * no way to read the value from WAAPI every frame.
     */
    !onUpdate && !transformTemplate && !repeatDelay && repeatType !== "mirror" && damping !== 0 && type !== "inertia";
  }
}
const underDampedSpring = {
  type: "spring",
  stiffness: 500,
  damping: 25,
  restSpeed: 10
};
const criticallyDampedSpring = (target) => ({
  type: "spring",
  stiffness: 550,
  damping: target === 0 ? 2 * Math.sqrt(550) : 30,
  restSpeed: 10
});
const keyframesTransition = {
  type: "keyframes",
  duration: 0.8
};
const ease = {
  type: "keyframes",
  ease: [0.25, 0.1, 0.35, 1],
  duration: 0.3
};
const getDefaultTransition = (valueKey, { keyframes: keyframes2 }) => {
  if (keyframes2.length > 2) {
    return keyframesTransition;
  } else if (transformProps.has(valueKey)) {
    return valueKey.startsWith("scale") ? criticallyDampedSpring(keyframes2[1]) : underDampedSpring;
  }
  return ease;
};
function isTransitionDefined({ when, delay: _delay, delayChildren, staggerChildren, staggerDirection, repeat, repeatType, repeatDelay, from, elapsed, ...transition }) {
  return !!Object.keys(transition).length;
}
const animateMotionValue = (name, value, target, transition = {}, element, isHandoff) => (onComplete) => {
  const valueTransition = getValueTransition(transition, name) || {};
  const delay = valueTransition.delay || transition.delay || 0;
  let { elapsed = 0 } = transition;
  elapsed = elapsed - /* @__PURE__ */ secondsToMilliseconds(delay);
  let options = {
    keyframes: Array.isArray(target) ? target : [null, target],
    ease: "easeOut",
    velocity: value.getVelocity(),
    ...valueTransition,
    delay: -elapsed,
    onUpdate: (v) => {
      value.set(v);
      valueTransition.onUpdate && valueTransition.onUpdate(v);
    },
    onComplete: () => {
      onComplete();
      valueTransition.onComplete && valueTransition.onComplete();
    },
    name,
    motionValue: value,
    element: isHandoff ? void 0 : element
  };
  if (!isTransitionDefined(valueTransition)) {
    options = {
      ...options,
      ...getDefaultTransition(name, options)
    };
  }
  if (options.duration) {
    options.duration = /* @__PURE__ */ secondsToMilliseconds(options.duration);
  }
  if (options.repeatDelay) {
    options.repeatDelay = /* @__PURE__ */ secondsToMilliseconds(options.repeatDelay);
  }
  if (options.from !== void 0) {
    options.keyframes[0] = options.from;
  }
  let shouldSkip = false;
  if (options.type === false || options.duration === 0 && !options.repeatDelay) {
    options.duration = 0;
    if (options.delay === 0) {
      shouldSkip = true;
    }
  }
  if (shouldSkip && !isHandoff && value.get() !== void 0) {
    const finalKeyframe = getFinalKeyframe(options.keyframes, valueTransition);
    if (finalKeyframe !== void 0) {
      frame.update(() => {
        options.onUpdate(finalKeyframe);
        options.onComplete();
      });
      return new GroupPlaybackControls([]);
    }
  }
  if (!isHandoff && AcceleratedAnimation.supports(options)) {
    return new AcceleratedAnimation(options);
  } else {
    return new MainThreadAnimation(options);
  }
};
function shouldBlockAnimation({ protectedKeys, needsAnimating }, key) {
  const shouldBlock = protectedKeys.hasOwnProperty(key) && needsAnimating[key] !== true;
  needsAnimating[key] = false;
  return shouldBlock;
}
function animateTarget(visualElement, targetAndTransition, { delay = 0, transitionOverride, type } = {}) {
  var _a;
  let { transition = visualElement.getDefaultTransition(), transitionEnd, ...target } = targetAndTransition;
  if (transitionOverride)
    transition = transitionOverride;
  const animations2 = [];
  const animationTypeState = type && visualElement.animationState && visualElement.animationState.getState()[type];
  for (const key in target) {
    const value = visualElement.getValue(key, (_a = visualElement.latestValues[key]) !== null && _a !== void 0 ? _a : null);
    const valueTarget = target[key];
    if (valueTarget === void 0 || animationTypeState && shouldBlockAnimation(animationTypeState, key)) {
      continue;
    }
    const valueTransition = {
      delay,
      ...getValueTransition(transition || {}, key)
    };
    let isHandoff = false;
    if (window.MotionHandoffAnimation) {
      const appearId = getOptimisedAppearId(visualElement);
      if (appearId) {
        const startTime = window.MotionHandoffAnimation(appearId, key, frame);
        if (startTime !== null) {
          valueTransition.startTime = startTime;
          isHandoff = true;
        }
      }
    }
    addValueToWillChange(visualElement, key);
    value.start(animateMotionValue(key, value, valueTarget, visualElement.shouldReduceMotion && positionalKeys.has(key) ? { type: false } : valueTransition, visualElement, isHandoff));
    const animation = value.animation;
    if (animation) {
      animations2.push(animation);
    }
  }
  if (transitionEnd) {
    Promise.all(animations2).then(() => {
      frame.update(() => {
        transitionEnd && setTarget(visualElement, transitionEnd);
      });
    });
  }
  return animations2;
}
function animateVariant(visualElement, variant, options = {}) {
  var _a;
  const resolved = resolveVariant(visualElement, variant, options.type === "exit" ? (_a = visualElement.presenceContext) === null || _a === void 0 ? void 0 : _a.custom : void 0);
  let { transition = visualElement.getDefaultTransition() || {} } = resolved || {};
  if (options.transitionOverride) {
    transition = options.transitionOverride;
  }
  const getAnimation = resolved ? () => Promise.all(animateTarget(visualElement, resolved, options)) : () => Promise.resolve();
  const getChildAnimations = visualElement.variantChildren && visualElement.variantChildren.size ? (forwardDelay = 0) => {
    const { delayChildren = 0, staggerChildren, staggerDirection } = transition;
    return animateChildren(visualElement, variant, delayChildren + forwardDelay, staggerChildren, staggerDirection, options);
  } : () => Promise.resolve();
  const { when } = transition;
  if (when) {
    const [first, last] = when === "beforeChildren" ? [getAnimation, getChildAnimations] : [getChildAnimations, getAnimation];
    return first().then(() => last());
  } else {
    return Promise.all([getAnimation(), getChildAnimations(options.delay)]);
  }
}
function animateChildren(visualElement, variant, delayChildren = 0, staggerChildren = 0, staggerDirection = 1, options) {
  const animations2 = [];
  const maxStaggerDuration = (visualElement.variantChildren.size - 1) * staggerChildren;
  const generateStaggerDuration = staggerDirection === 1 ? (i2 = 0) => i2 * staggerChildren : (i2 = 0) => maxStaggerDuration - i2 * staggerChildren;
  Array.from(visualElement.variantChildren).sort(sortByTreeOrder).forEach((child, i2) => {
    child.notify("AnimationStart", variant);
    animations2.push(animateVariant(child, variant, {
      ...options,
      delay: delayChildren + generateStaggerDuration(i2)
    }).then(() => child.notify("AnimationComplete", variant)));
  });
  return Promise.all(animations2);
}
function sortByTreeOrder(a, b) {
  return a.sortNodePosition(b);
}
function animateVisualElement(visualElement, definition, options = {}) {
  visualElement.notify("AnimationStart", definition);
  let animation;
  if (Array.isArray(definition)) {
    const animations2 = definition.map((variant) => animateVariant(visualElement, variant, options));
    animation = Promise.all(animations2);
  } else if (typeof definition === "string") {
    animation = animateVariant(visualElement, definition, options);
  } else {
    const resolvedDefinition = typeof definition === "function" ? resolveVariant(visualElement, definition, options.custom) : definition;
    animation = Promise.all(animateTarget(visualElement, resolvedDefinition, options));
  }
  return animation.then(() => {
    visualElement.notify("AnimationComplete", definition);
  });
}
const numVariantProps = variantProps.length;
function getVariantContext(visualElement) {
  if (!visualElement)
    return void 0;
  if (!visualElement.isControllingVariants) {
    const context2 = visualElement.parent ? getVariantContext(visualElement.parent) || {} : {};
    if (visualElement.props.initial !== void 0) {
      context2.initial = visualElement.props.initial;
    }
    return context2;
  }
  const context = {};
  for (let i2 = 0; i2 < numVariantProps; i2++) {
    const name = variantProps[i2];
    const prop = visualElement.props[name];
    if (isVariantLabel(prop) || prop === false) {
      context[name] = prop;
    }
  }
  return context;
}
const reversePriorityOrder = [...variantPriorityOrder].reverse();
const numAnimationTypes = variantPriorityOrder.length;
function animateList(visualElement) {
  return (animations2) => Promise.all(animations2.map(({ animation, options }) => animateVisualElement(visualElement, animation, options)));
}
function createAnimationState(visualElement) {
  let animate = animateList(visualElement);
  let state = createState();
  let isInitialRender = true;
  const buildResolvedTypeValues = (type) => (acc, definition) => {
    var _a;
    const resolved = resolveVariant(visualElement, definition, type === "exit" ? (_a = visualElement.presenceContext) === null || _a === void 0 ? void 0 : _a.custom : void 0);
    if (resolved) {
      const { transition, transitionEnd, ...target } = resolved;
      acc = { ...acc, ...target, ...transitionEnd };
    }
    return acc;
  };
  function setAnimateFunction(makeAnimator) {
    animate = makeAnimator(visualElement);
  }
  function animateChanges(changedActiveType) {
    const { props } = visualElement;
    const context = getVariantContext(visualElement.parent) || {};
    const animations2 = [];
    const removedKeys = /* @__PURE__ */ new Set();
    let encounteredKeys = {};
    let removedVariantIndex = Infinity;
    for (let i2 = 0; i2 < numAnimationTypes; i2++) {
      const type = reversePriorityOrder[i2];
      const typeState = state[type];
      const prop = props[type] !== void 0 ? props[type] : context[type];
      const propIsVariant = isVariantLabel(prop);
      const activeDelta = type === changedActiveType ? typeState.isActive : null;
      if (activeDelta === false)
        removedVariantIndex = i2;
      let isInherited = prop === context[type] && prop !== props[type] && propIsVariant;
      if (isInherited && isInitialRender && visualElement.manuallyAnimateOnMount) {
        isInherited = false;
      }
      typeState.protectedKeys = { ...encounteredKeys };
      if (
        // If it isn't active and hasn't *just* been set as inactive
        !typeState.isActive && activeDelta === null || // If we didn't and don't have any defined prop for this animation type
        !prop && !typeState.prevProp || // Or if the prop doesn't define an animation
        isAnimationControls(prop) || typeof prop === "boolean"
      ) {
        continue;
      }
      const variantDidChange = checkVariantsDidChange(typeState.prevProp, prop);
      let shouldAnimateType = variantDidChange || // If we're making this variant active, we want to always make it active
      type === changedActiveType && typeState.isActive && !isInherited && propIsVariant || // If we removed a higher-priority variant (i is in reverse order)
      i2 > removedVariantIndex && propIsVariant;
      let handledRemovedValues = false;
      const definitionList = Array.isArray(prop) ? prop : [prop];
      let resolvedValues = definitionList.reduce(buildResolvedTypeValues(type), {});
      if (activeDelta === false)
        resolvedValues = {};
      const { prevResolvedValues = {} } = typeState;
      const allKeys = {
        ...prevResolvedValues,
        ...resolvedValues
      };
      const markToAnimate = (key) => {
        shouldAnimateType = true;
        if (removedKeys.has(key)) {
          handledRemovedValues = true;
          removedKeys.delete(key);
        }
        typeState.needsAnimating[key] = true;
        const motionValue2 = visualElement.getValue(key);
        if (motionValue2)
          motionValue2.liveStyle = false;
      };
      for (const key in allKeys) {
        const next = resolvedValues[key];
        const prev = prevResolvedValues[key];
        if (encounteredKeys.hasOwnProperty(key))
          continue;
        let valueHasChanged = false;
        if (isKeyframesTarget(next) && isKeyframesTarget(prev)) {
          valueHasChanged = !shallowCompare(next, prev);
        } else {
          valueHasChanged = next !== prev;
        }
        if (valueHasChanged) {
          if (next !== void 0 && next !== null) {
            markToAnimate(key);
          } else {
            removedKeys.add(key);
          }
        } else if (next !== void 0 && removedKeys.has(key)) {
          markToAnimate(key);
        } else {
          typeState.protectedKeys[key] = true;
        }
      }
      typeState.prevProp = prop;
      typeState.prevResolvedValues = resolvedValues;
      if (typeState.isActive) {
        encounteredKeys = { ...encounteredKeys, ...resolvedValues };
      }
      if (isInitialRender && visualElement.blockInitialAnimation) {
        shouldAnimateType = false;
      }
      const willAnimateViaParent = isInherited && variantDidChange;
      const needsAnimating = !willAnimateViaParent || handledRemovedValues;
      if (shouldAnimateType && needsAnimating) {
        animations2.push(...definitionList.map((animation) => ({
          animation,
          options: { type }
        })));
      }
    }
    if (removedKeys.size) {
      const fallbackAnimation = {};
      removedKeys.forEach((key) => {
        const fallbackTarget = visualElement.getBaseTarget(key);
        const motionValue2 = visualElement.getValue(key);
        if (motionValue2)
          motionValue2.liveStyle = true;
        fallbackAnimation[key] = fallbackTarget !== null && fallbackTarget !== void 0 ? fallbackTarget : null;
      });
      animations2.push({ animation: fallbackAnimation });
    }
    let shouldAnimate = Boolean(animations2.length);
    if (isInitialRender && (props.initial === false || props.initial === props.animate) && !visualElement.manuallyAnimateOnMount) {
      shouldAnimate = false;
    }
    isInitialRender = false;
    return shouldAnimate ? animate(animations2) : Promise.resolve();
  }
  function setActive(type, isActive) {
    var _a;
    if (state[type].isActive === isActive)
      return Promise.resolve();
    (_a = visualElement.variantChildren) === null || _a === void 0 ? void 0 : _a.forEach((child) => {
      var _a2;
      return (_a2 = child.animationState) === null || _a2 === void 0 ? void 0 : _a2.setActive(type, isActive);
    });
    state[type].isActive = isActive;
    const animations2 = animateChanges(type);
    for (const key in state) {
      state[key].protectedKeys = {};
    }
    return animations2;
  }
  return {
    animateChanges,
    setActive,
    setAnimateFunction,
    getState: () => state,
    reset: () => {
      state = createState();
      isInitialRender = true;
    }
  };
}
function checkVariantsDidChange(prev, next) {
  if (typeof next === "string") {
    return next !== prev;
  } else if (Array.isArray(next)) {
    return !shallowCompare(next, prev);
  }
  return false;
}
function createTypeState(isActive = false) {
  return {
    isActive,
    protectedKeys: {},
    needsAnimating: {},
    prevResolvedValues: {}
  };
}
function createState() {
  return {
    animate: createTypeState(true),
    whileInView: createTypeState(),
    whileHover: createTypeState(),
    whileTap: createTypeState(),
    whileDrag: createTypeState(),
    whileFocus: createTypeState(),
    exit: createTypeState()
  };
}
class Feature {
  constructor(node) {
    this.isMounted = false;
    this.node = node;
  }
  update() {
  }
}
class AnimationFeature extends Feature {
  /**
   * We dynamically generate the AnimationState manager as it contains a reference
   * to the underlying animation library. We only want to load that if we load this,
   * so people can optionally code split it out using the `m` component.
   */
  constructor(node) {
    super(node);
    node.animationState || (node.animationState = createAnimationState(node));
  }
  updateAnimationControlsSubscription() {
    const { animate } = this.node.getProps();
    if (isAnimationControls(animate)) {
      this.unmountControls = animate.subscribe(this.node);
    }
  }
  /**
   * Subscribe any provided AnimationControls to the component's VisualElement
   */
  mount() {
    this.updateAnimationControlsSubscription();
  }
  update() {
    const { animate } = this.node.getProps();
    const { animate: prevAnimate } = this.node.prevProps || {};
    if (animate !== prevAnimate) {
      this.updateAnimationControlsSubscription();
    }
  }
  unmount() {
    var _a;
    this.node.animationState.reset();
    (_a = this.unmountControls) === null || _a === void 0 ? void 0 : _a.call(this);
  }
}
let id = 0;
class ExitAnimationFeature extends Feature {
  constructor() {
    super(...arguments);
    this.id = id++;
  }
  update() {
    if (!this.node.presenceContext)
      return;
    const { isPresent, onExitComplete } = this.node.presenceContext;
    const { isPresent: prevIsPresent } = this.node.prevPresenceContext || {};
    if (!this.node.animationState || isPresent === prevIsPresent) {
      return;
    }
    const exitAnimation = this.node.animationState.setActive("exit", !isPresent);
    if (onExitComplete && !isPresent) {
      exitAnimation.then(() => onExitComplete(this.id));
    }
  }
  mount() {
    const { register } = this.node.presenceContext || {};
    if (register) {
      this.unmount = register(this.id);
    }
  }
  unmount() {
  }
}
const animations = {
  animation: {
    Feature: AnimationFeature
  },
  exit: {
    Feature: ExitAnimationFeature
  }
};
const isDragging = {
  y: false
};
function isDragActive() {
  return isDragging.y;
}
const isPrimaryPointer = (event) => {
  if (event.pointerType === "mouse") {
    return typeof event.button !== "number" || event.button <= 0;
  } else {
    return event.isPrimary !== false;
  }
};
function addDomEvent(target, eventName, handler, options = { passive: true }) {
  target.addEventListener(eventName, handler, options);
  return () => target.removeEventListener(eventName, handler);
}
function extractEventInfo(event) {
  return {
    point: {
      x: event.pageX,
      y: event.pageY
    }
  };
}
const createAxis = () => ({ min: 0, max: 0 });
const createBox = () => ({
  x: createAxis(),
  y: createAxis()
});
function convertBoundingBoxToBox({ top, left, right, bottom }) {
  return {
    x: { min: left, max: right },
    y: { min: top, max: bottom }
  };
}
function transformBoxPoints(point2, transformPoint) {
  if (!transformPoint)
    return point2;
  const topLeft = transformPoint({ x: point2.left, y: point2.top });
  const bottomRight = transformPoint({ x: point2.right, y: point2.bottom });
  return {
    top: topLeft.y,
    left: topLeft.x,
    bottom: bottomRight.y,
    right: bottomRight.x
  };
}
function measureViewportBox(instance, transformPoint) {
  return convertBoundingBoxToBox(transformBoxPoints(instance.getBoundingClientRect(), transformPoint));
}
function resolveElements(elementOrSelector, scope, selectorCache) {
  var _a;
  if (elementOrSelector instanceof Element) {
    return [elementOrSelector];
  } else if (typeof elementOrSelector === "string") {
    let root = document;
    const elements = (_a = void 0) !== null && _a !== void 0 ? _a : root.querySelectorAll(elementOrSelector);
    return elements ? Array.from(elements) : [];
  }
  return Array.from(elementOrSelector);
}
function setupGesture(elementOrSelector, options) {
  const elements = resolveElements(elementOrSelector);
  const gestureAbortController = new AbortController();
  const eventOptions = {
    passive: true,
    ...options,
    signal: gestureAbortController.signal
  };
  const cancel = () => gestureAbortController.abort();
  return [elements, eventOptions, cancel];
}
function filterEvents$1(callback) {
  return (event) => {
    if (event.pointerType === "touch" || isDragActive())
      return;
    callback(event);
  };
}
function hover(elementOrSelector, onHoverStart, options = {}) {
  const [elements, eventOptions, cancel] = setupGesture(elementOrSelector, options);
  const onPointerEnter = filterEvents$1((enterEvent) => {
    const { target } = enterEvent;
    const onHoverEnd = onHoverStart(enterEvent);
    if (typeof onHoverEnd !== "function" || !target)
      return;
    const onPointerLeave = filterEvents$1((leaveEvent) => {
      onHoverEnd(leaveEvent);
      target.removeEventListener("pointerleave", onPointerLeave);
    });
    target.addEventListener("pointerleave", onPointerLeave, eventOptions);
  });
  elements.forEach((element) => {
    element.addEventListener("pointerenter", onPointerEnter, eventOptions);
  });
  return cancel;
}
function handleHoverEvent(node, event, lifecycle) {
  const { props } = node;
  if (node.animationState && props.whileHover) {
    node.animationState.setActive("whileHover", lifecycle === "Start");
  }
  const eventName = "onHover" + lifecycle;
  const callback = props[eventName];
  if (callback) {
    frame.postRender(() => callback(event, extractEventInfo(event)));
  }
}
class HoverGesture extends Feature {
  mount() {
    const { current } = this.node;
    if (!current)
      return;
    this.unmount = hover(current, (startEvent) => {
      handleHoverEvent(this.node, startEvent, "Start");
      return (endEvent) => handleHoverEvent(this.node, endEvent, "End");
    });
  }
  unmount() {
  }
}
class FocusGesture extends Feature {
  constructor() {
    super(...arguments);
    this.isActive = false;
  }
  onFocus() {
    let isFocusVisible = false;
    try {
      isFocusVisible = this.node.current.matches(":focus-visible");
    } catch (e) {
      isFocusVisible = true;
    }
    if (!isFocusVisible || !this.node.animationState)
      return;
    this.node.animationState.setActive("whileFocus", true);
    this.isActive = true;
  }
  onBlur() {
    if (!this.isActive || !this.node.animationState)
      return;
    this.node.animationState.setActive("whileFocus", false);
    this.isActive = false;
  }
  mount() {
    this.unmount = pipe(addDomEvent(this.node.current, "focus", () => this.onFocus()), addDomEvent(this.node.current, "blur", () => this.onBlur()));
  }
  unmount() {
  }
}
const isNodeOrChild = (parent, child) => {
  if (!child) {
    return false;
  } else if (parent === child) {
    return true;
  } else {
    return isNodeOrChild(parent, child.parentElement);
  }
};
const focusableElements = /* @__PURE__ */ new Set([
  "BUTTON",
  "INPUT",
  "SELECT",
  "TEXTAREA",
  "A"
]);
function isElementKeyboardAccessible(element) {
  return focusableElements.has(element.tagName) || element.tabIndex !== -1;
}
const isPressing = /* @__PURE__ */ new WeakSet();
function filterEvents(callback) {
  return (event) => {
    if (event.key !== "Enter")
      return;
    callback(event);
  };
}
function firePointerEvent(target, type) {
  target.dispatchEvent(new PointerEvent("pointer" + type, { isPrimary: true, bubbles: true }));
}
const enableKeyboardPress = (focusEvent, eventOptions) => {
  const element = focusEvent.currentTarget;
  if (!element)
    return;
  const handleKeydown = filterEvents(() => {
    if (isPressing.has(element))
      return;
    firePointerEvent(element, "down");
    const handleKeyup = filterEvents(() => {
      firePointerEvent(element, "up");
    });
    const handleBlur = () => firePointerEvent(element, "cancel");
    element.addEventListener("keyup", handleKeyup, eventOptions);
    element.addEventListener("blur", handleBlur, eventOptions);
  });
  element.addEventListener("keydown", handleKeydown, eventOptions);
  element.addEventListener("blur", () => element.removeEventListener("keydown", handleKeydown), eventOptions);
};
function isValidPressEvent(event) {
  return isPrimaryPointer(event) && true;
}
function press(elementOrSelector, onPressStart, options = {}) {
  const [elements, eventOptions, cancelEvents] = setupGesture(elementOrSelector, options);
  const startPress = (startEvent) => {
    const element = startEvent.currentTarget;
    if (!isValidPressEvent(startEvent) || isPressing.has(element))
      return;
    isPressing.add(element);
    const onPressEnd = onPressStart(startEvent);
    const onPointerEnd = (endEvent, success) => {
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("pointercancel", onPointerCancel);
      if (!isValidPressEvent(endEvent) || !isPressing.has(element)) {
        return;
      }
      isPressing.delete(element);
      if (typeof onPressEnd === "function") {
        onPressEnd(endEvent, { success });
      }
    };
    const onPointerUp = (upEvent) => {
      onPointerEnd(upEvent, options.useGlobalTarget || isNodeOrChild(element, upEvent.target));
    };
    const onPointerCancel = (cancelEvent) => {
      onPointerEnd(cancelEvent, false);
    };
    window.addEventListener("pointerup", onPointerUp, eventOptions);
    window.addEventListener("pointercancel", onPointerCancel, eventOptions);
  };
  elements.forEach((element) => {
    if (!isElementKeyboardAccessible(element) && element.getAttribute("tabindex") === null) {
      element.tabIndex = 0;
    }
    const target = options.useGlobalTarget ? window : element;
    target.addEventListener("pointerdown", startPress, eventOptions);
    element.addEventListener("focus", (event) => enableKeyboardPress(event, eventOptions), eventOptions);
  });
  return cancelEvents;
}
function handlePressEvent(node, event, lifecycle) {
  const { props } = node;
  if (node.animationState && props.whileTap) {
    node.animationState.setActive("whileTap", lifecycle === "Start");
  }
  const eventName = "onTap" + (lifecycle === "End" ? "" : lifecycle);
  const callback = props[eventName];
  if (callback) {
    frame.postRender(() => callback(event, extractEventInfo(event)));
  }
}
class PressGesture extends Feature {
  mount() {
    const { current } = this.node;
    if (!current)
      return;
    this.unmount = press(current, (startEvent) => {
      handlePressEvent(this.node, startEvent, "Start");
      return (endEvent, { success }) => handlePressEvent(this.node, endEvent, success ? "End" : "Cancel");
    }, { useGlobalTarget: this.node.props.globalTapTarget });
  }
  unmount() {
  }
}
const observerCallbacks = /* @__PURE__ */ new WeakMap();
const observers = /* @__PURE__ */ new WeakMap();
const fireObserverCallback = (entry) => {
  const callback = observerCallbacks.get(entry.target);
  callback && callback(entry);
};
const fireAllObserverCallbacks = (entries) => {
  entries.forEach(fireObserverCallback);
};
function initIntersectionObserver({ root, ...options }) {
  const lookupRoot = root || document;
  if (!observers.has(lookupRoot)) {
    observers.set(lookupRoot, {});
  }
  const rootObservers = observers.get(lookupRoot);
  const key = JSON.stringify(options);
  if (!rootObservers[key]) {
    rootObservers[key] = new IntersectionObserver(fireAllObserverCallbacks, { root, ...options });
  }
  return rootObservers[key];
}
function observeIntersection(element, options, callback) {
  const rootInteresectionObserver = initIntersectionObserver(options);
  observerCallbacks.set(element, callback);
  rootInteresectionObserver.observe(element);
  return () => {
    observerCallbacks.delete(element);
    rootInteresectionObserver.unobserve(element);
  };
}
const thresholdNames = {
  some: 0,
  all: 1
};
class InViewFeature extends Feature {
  constructor() {
    super(...arguments);
    this.hasEnteredView = false;
    this.isInView = false;
  }
  startObserver() {
    this.unmount();
    const { viewport = {} } = this.node.getProps();
    const { root, margin: rootMargin, amount = "some", once } = viewport;
    const options = {
      root: root ? root.current : void 0,
      rootMargin,
      threshold: typeof amount === "number" ? amount : thresholdNames[amount]
    };
    const onIntersectionUpdate = (entry) => {
      const { isIntersecting } = entry;
      if (this.isInView === isIntersecting)
        return;
      this.isInView = isIntersecting;
      if (once && !isIntersecting && this.hasEnteredView) {
        return;
      } else if (isIntersecting) {
        this.hasEnteredView = true;
      }
      if (this.node.animationState) {
        this.node.animationState.setActive("whileInView", isIntersecting);
      }
      const { onViewportEnter, onViewportLeave } = this.node.getProps();
      const callback = isIntersecting ? onViewportEnter : onViewportLeave;
      callback && callback(entry);
    };
    return observeIntersection(this.node.current, options, onIntersectionUpdate);
  }
  mount() {
    this.startObserver();
  }
  update() {
    if (typeof IntersectionObserver === "undefined")
      return;
    const { props, prevProps } = this.node;
    const hasOptionsChanged = ["amount", "margin", "root"].some(hasViewportOptionChanged(props, prevProps));
    if (hasOptionsChanged) {
      this.startObserver();
    }
  }
  unmount() {
  }
}
function hasViewportOptionChanged({ viewport = {} }, { viewport: prevViewport = {} } = {}) {
  return (name) => viewport[name] !== prevViewport[name];
}
const gestureAnimations = {
  inView: {
    Feature: InViewFeature
  },
  tap: {
    Feature: PressGesture
  },
  focus: {
    Feature: FocusGesture
  },
  hover: {
    Feature: HoverGesture
  }
};
const prefersReducedMotion = { current: null };
const hasReducedMotionListener = { current: false };
function initPrefersReducedMotion() {
  hasReducedMotionListener.current = true;
  if (!isBrowser)
    return;
  if (window.matchMedia) {
    const motionMediaQuery = window.matchMedia("(prefers-reduced-motion)");
    const setReducedMotionPreferences = () => prefersReducedMotion.current = motionMediaQuery.matches;
    motionMediaQuery.addListener(setReducedMotionPreferences);
    setReducedMotionPreferences();
  } else {
    prefersReducedMotion.current = false;
  }
}
const valueTypes = [...dimensionValueTypes, color, complex];
const findValueType = (v) => valueTypes.find(testValueType(v));
const visualElementStore = /* @__PURE__ */ new WeakMap();
function updateMotionValuesFromProps(element, next, prev) {
  for (const key in next) {
    const nextValue = next[key];
    const prevValue = prev[key];
    if (isMotionValue(nextValue)) {
      element.addValue(key, nextValue);
      if (process.env.NODE_ENV === "development") {
        warnOnce(nextValue.version === "11.18.2", `Attempting to mix Motion versions ${nextValue.version} with 11.18.2 may not work as expected.`);
      }
    } else if (isMotionValue(prevValue)) {
      element.addValue(key, motionValue(nextValue, { owner: element }));
    } else if (prevValue !== nextValue) {
      if (element.hasValue(key)) {
        const existingValue = element.getValue(key);
        if (existingValue.liveStyle === true) {
          existingValue.jump(nextValue);
        } else if (!existingValue.hasAnimated) {
          existingValue.set(nextValue);
        }
      } else {
        const latestValue = element.getStaticValue(key);
        element.addValue(key, motionValue(latestValue !== void 0 ? latestValue : nextValue, { owner: element }));
      }
    }
  }
  for (const key in prev) {
    if (next[key] === void 0)
      element.removeValue(key);
  }
  return next;
}
const propEventHandlers = [
  "AnimationStart",
  "AnimationComplete",
  "Update",
  "BeforeLayoutMeasure",
  "LayoutMeasure",
  "LayoutAnimationStart",
  "LayoutAnimationComplete"
];
class VisualElement {
  /**
   * This method takes React props and returns found MotionValues. For example, HTML
   * MotionValues will be found within the style prop, whereas for Three.js within attribute arrays.
   *
   * This isn't an abstract method as it needs calling in the constructor, but it is
   * intended to be one.
   */
  scrapeMotionValuesFromProps(_props, _prevProps, _visualElement) {
    return {};
  }
  constructor({ parent, props, presenceContext, reducedMotionConfig, blockInitialAnimation, visualState }, options = {}) {
    this.current = null;
    this.children = /* @__PURE__ */ new Set();
    this.isVariantNode = false;
    this.isControllingVariants = false;
    this.shouldReduceMotion = null;
    this.values = /* @__PURE__ */ new Map();
    this.KeyframeResolver = KeyframeResolver;
    this.features = {};
    this.valueSubscriptions = /* @__PURE__ */ new Map();
    this.prevMotionValues = {};
    this.events = {};
    this.propEventSubscriptions = {};
    this.notifyUpdate = () => this.notify("Update", this.latestValues);
    this.render = () => {
      if (!this.current)
        return;
      this.triggerBuild();
      this.renderInstance(this.current, this.renderState, this.props.style, this.projection);
    };
    this.renderScheduledAt = 0;
    this.scheduleRender = () => {
      const now2 = time.now();
      if (this.renderScheduledAt < now2) {
        this.renderScheduledAt = now2;
        frame.render(this.render, false, true);
      }
    };
    const { latestValues, renderState, onUpdate } = visualState;
    this.onUpdate = onUpdate;
    this.latestValues = latestValues;
    this.baseTarget = { ...latestValues };
    this.initialValues = props.initial ? { ...latestValues } : {};
    this.renderState = renderState;
    this.parent = parent;
    this.props = props;
    this.presenceContext = presenceContext;
    this.depth = parent ? parent.depth + 1 : 0;
    this.reducedMotionConfig = reducedMotionConfig;
    this.options = options;
    this.blockInitialAnimation = Boolean(blockInitialAnimation);
    this.isControllingVariants = isControllingVariants(props);
    this.isVariantNode = isVariantNode(props);
    if (this.isVariantNode) {
      this.variantChildren = /* @__PURE__ */ new Set();
    }
    this.manuallyAnimateOnMount = Boolean(parent && parent.current);
    const { willChange, ...initialMotionValues } = this.scrapeMotionValuesFromProps(props, {}, this);
    for (const key in initialMotionValues) {
      const value = initialMotionValues[key];
      if (latestValues[key] !== void 0 && isMotionValue(value)) {
        value.set(latestValues[key], false);
      }
    }
  }
  mount(instance) {
    this.current = instance;
    visualElementStore.set(instance, this);
    if (this.projection && !this.projection.instance) {
      this.projection.mount(instance);
    }
    if (this.parent && this.isVariantNode && !this.isControllingVariants) {
      this.removeFromVariantTree = this.parent.addVariantChild(this);
    }
    this.values.forEach((value, key) => this.bindToMotionValue(key, value));
    if (!hasReducedMotionListener.current) {
      initPrefersReducedMotion();
    }
    this.shouldReduceMotion = this.reducedMotionConfig === "never" ? false : this.reducedMotionConfig === "always" ? true : prefersReducedMotion.current;
    if (process.env.NODE_ENV !== "production") {
      warnOnce(this.shouldReduceMotion !== true, "You have Reduced Motion enabled on your device. Animations may not appear as expected.");
    }
    if (this.parent)
      this.parent.children.add(this);
    this.update(this.props, this.presenceContext);
  }
  unmount() {
    visualElementStore.delete(this.current);
    this.projection && this.projection.unmount();
    cancelFrame(this.notifyUpdate);
    cancelFrame(this.render);
    this.valueSubscriptions.forEach((remove) => remove());
    this.valueSubscriptions.clear();
    this.removeFromVariantTree && this.removeFromVariantTree();
    this.parent && this.parent.children.delete(this);
    for (const key in this.events) {
      this.events[key].clear();
    }
    for (const key in this.features) {
      const feature = this.features[key];
      if (feature) {
        feature.unmount();
        feature.isMounted = false;
      }
    }
    this.current = null;
  }
  bindToMotionValue(key, value) {
    if (this.valueSubscriptions.has(key)) {
      this.valueSubscriptions.get(key)();
    }
    const valueIsTransform = transformProps.has(key);
    const removeOnChange = value.on("change", (latestValue) => {
      this.latestValues[key] = latestValue;
      this.props.onUpdate && frame.preRender(this.notifyUpdate);
      if (valueIsTransform && this.projection) {
        this.projection.isTransformDirty = true;
      }
    });
    const removeOnRenderRequest = value.on("renderRequest", this.scheduleRender);
    let removeSyncCheck;
    if (window.MotionCheckAppearSync) {
      removeSyncCheck = window.MotionCheckAppearSync(this, key, value);
    }
    this.valueSubscriptions.set(key, () => {
      removeOnChange();
      removeOnRenderRequest();
      if (removeSyncCheck)
        removeSyncCheck();
      if (value.owner)
        value.stop();
    });
  }
  sortNodePosition(other) {
    if (!this.current || !this.sortInstanceNodePosition || this.type !== other.type) {
      return 0;
    }
    return this.sortInstanceNodePosition(this.current, other.current);
  }
  updateFeatures() {
    let key = "animation";
    for (key in featureDefinitions) {
      const featureDefinition = featureDefinitions[key];
      if (!featureDefinition)
        continue;
      const { isEnabled, Feature: FeatureConstructor } = featureDefinition;
      if (!this.features[key] && FeatureConstructor && isEnabled(this.props)) {
        this.features[key] = new FeatureConstructor(this);
      }
      if (this.features[key]) {
        const feature = this.features[key];
        if (feature.isMounted) {
          feature.update();
        } else {
          feature.mount();
          feature.isMounted = true;
        }
      }
    }
  }
  triggerBuild() {
    this.build(this.renderState, this.latestValues, this.props);
  }
  /**
   * Measure the current viewport box with or without transforms.
   * Only measures axis-aligned boxes, rotate and skew must be manually
   * removed with a re-render to work.
   */
  measureViewportBox() {
    return this.current ? this.measureInstanceViewportBox(this.current, this.props) : createBox();
  }
  getStaticValue(key) {
    return this.latestValues[key];
  }
  setStaticValue(key, value) {
    this.latestValues[key] = value;
  }
  /**
   * Update the provided props. Ensure any newly-added motion values are
   * added to our map, old ones removed, and listeners updated.
   */
  update(props, presenceContext) {
    if (props.transformTemplate || this.props.transformTemplate) {
      this.scheduleRender();
    }
    this.prevProps = this.props;
    this.props = props;
    this.prevPresenceContext = this.presenceContext;
    this.presenceContext = presenceContext;
    for (let i2 = 0; i2 < propEventHandlers.length; i2++) {
      const key = propEventHandlers[i2];
      if (this.propEventSubscriptions[key]) {
        this.propEventSubscriptions[key]();
        delete this.propEventSubscriptions[key];
      }
      const listenerName = "on" + key;
      const listener = props[listenerName];
      if (listener) {
        this.propEventSubscriptions[key] = this.on(key, listener);
      }
    }
    this.prevMotionValues = updateMotionValuesFromProps(this, this.scrapeMotionValuesFromProps(props, this.prevProps, this), this.prevMotionValues);
    if (this.handleChildMotionValue) {
      this.handleChildMotionValue();
    }
    this.onUpdate && this.onUpdate(this);
  }
  getProps() {
    return this.props;
  }
  /**
   * Returns the variant definition with a given name.
   */
  getVariant(name) {
    return this.props.variants ? this.props.variants[name] : void 0;
  }
  /**
   * Returns the defined default transition on this component.
   */
  getDefaultTransition() {
    return this.props.transition;
  }
  getTransformPagePoint() {
    return this.props.transformPagePoint;
  }
  getClosestVariantNode() {
    return this.isVariantNode ? this : this.parent ? this.parent.getClosestVariantNode() : void 0;
  }
  /**
   * Add a child visual element to our set of children.
   */
  addVariantChild(child) {
    const closestVariantNode = this.getClosestVariantNode();
    if (closestVariantNode) {
      closestVariantNode.variantChildren && closestVariantNode.variantChildren.add(child);
      return () => closestVariantNode.variantChildren.delete(child);
    }
  }
  /**
   * Add a motion value and bind it to this visual element.
   */
  addValue(key, value) {
    const existingValue = this.values.get(key);
    if (value !== existingValue) {
      if (existingValue)
        this.removeValue(key);
      this.bindToMotionValue(key, value);
      this.values.set(key, value);
      this.latestValues[key] = value.get();
    }
  }
  /**
   * Remove a motion value and unbind any active subscriptions.
   */
  removeValue(key) {
    this.values.delete(key);
    const unsubscribe = this.valueSubscriptions.get(key);
    if (unsubscribe) {
      unsubscribe();
      this.valueSubscriptions.delete(key);
    }
    delete this.latestValues[key];
    this.removeValueFromRenderState(key, this.renderState);
  }
  /**
   * Check whether we have a motion value for this key
   */
  hasValue(key) {
    return this.values.has(key);
  }
  getValue(key, defaultValue) {
    if (this.props.values && this.props.values[key]) {
      return this.props.values[key];
    }
    let value = this.values.get(key);
    if (value === void 0 && defaultValue !== void 0) {
      value = motionValue(defaultValue === null ? void 0 : defaultValue, { owner: this });
      this.addValue(key, value);
    }
    return value;
  }
  /**
   * If we're trying to animate to a previously unencountered value,
   * we need to check for it in our state and as a last resort read it
   * directly from the instance (which might have performance implications).
   */
  readValue(key, target) {
    var _a;
    let value = this.latestValues[key] !== void 0 || !this.current ? this.latestValues[key] : (_a = this.getBaseTargetFromProps(this.props, key)) !== null && _a !== void 0 ? _a : this.readValueFromInstance(this.current, key, this.options);
    if (value !== void 0 && value !== null) {
      if (typeof value === "string" && (isNumericalString(value) || isZeroValueString(value))) {
        value = parseFloat(value);
      } else if (!findValueType(value) && complex.test(target)) {
        value = getAnimatableNone(key, target);
      }
      this.setBaseTarget(key, isMotionValue(value) ? value.get() : value);
    }
    return isMotionValue(value) ? value.get() : value;
  }
  /**
   * Set the base target to later animate back to. This is currently
   * only hydrated on creation and when we first read a value.
   */
  setBaseTarget(key, value) {
    this.baseTarget[key] = value;
  }
  /**
   * Find the base target for a value thats been removed from all animation
   * props.
   */
  getBaseTarget(key) {
    var _a;
    const { initial: initial2 } = this.props;
    let valueFromInitial;
    if (typeof initial2 === "string" || typeof initial2 === "object") {
      const variant = resolveVariantFromProps(this.props, initial2, (_a = this.presenceContext) === null || _a === void 0 ? void 0 : _a.custom);
      if (variant) {
        valueFromInitial = variant[key];
      }
    }
    if (initial2 && valueFromInitial !== void 0) {
      return valueFromInitial;
    }
    const target = this.getBaseTargetFromProps(this.props, key);
    if (target !== void 0 && !isMotionValue(target))
      return target;
    return this.initialValues[key] !== void 0 && valueFromInitial === void 0 ? void 0 : this.baseTarget[key];
  }
  on(eventName, callback) {
    if (!this.events[eventName]) {
      this.events[eventName] = new SubscriptionManager();
    }
    return this.events[eventName].add(callback);
  }
  notify(eventName, ...args) {
    if (this.events[eventName]) {
      this.events[eventName].notify(...args);
    }
  }
}
class DOMVisualElement extends VisualElement {
  constructor() {
    super(...arguments);
    this.KeyframeResolver = DOMKeyframesResolver;
  }
  sortInstanceNodePosition(a, b) {
    return a.compareDocumentPosition(b) & 2 ? 1 : -1;
  }
  getBaseTargetFromProps(props, key) {
    return props.style ? props.style[key] : void 0;
  }
  removeValueFromRenderState(key, { vars, style }) {
    delete vars[key];
    delete style[key];
  }
  handleChildMotionValue() {
    if (this.childSubscription) {
      this.childSubscription();
      delete this.childSubscription;
    }
    const { children } = this.props;
    if (isMotionValue(children)) {
      this.childSubscription = children.on("change", (latest) => {
        if (this.current) {
          this.current.textContent = `${latest}`;
        }
      });
    }
  }
}
function getComputedStyle$1(element) {
  return window.getComputedStyle(element);
}
class HTMLVisualElement extends DOMVisualElement {
  constructor() {
    super(...arguments);
    this.type = "html";
    this.renderInstance = renderHTML;
  }
  readValueFromInstance(instance, key) {
    if (transformProps.has(key)) {
      const defaultType = getDefaultValueType(key);
      return defaultType ? defaultType.default || 0 : 0;
    } else {
      const computedStyle = getComputedStyle$1(instance);
      const value = (isCSSVariableName(key) ? computedStyle.getPropertyValue(key) : computedStyle[key]) || 0;
      return typeof value === "string" ? value.trim() : value;
    }
  }
  measureInstanceViewportBox(instance, { transformPagePoint }) {
    return measureViewportBox(instance, transformPagePoint);
  }
  build(renderState, latestValues, props) {
    buildHTMLStyles(renderState, latestValues, props.transformTemplate);
  }
  scrapeMotionValuesFromProps(props, prevProps, visualElement) {
    return scrapeMotionValuesFromProps$1(props, prevProps, visualElement);
  }
}
class SVGVisualElement extends DOMVisualElement {
  constructor() {
    super(...arguments);
    this.type = "svg";
    this.isSVGTag = false;
    this.measureInstanceViewportBox = createBox;
  }
  getBaseTargetFromProps(props, key) {
    return props[key];
  }
  readValueFromInstance(instance, key) {
    if (transformProps.has(key)) {
      const defaultType = getDefaultValueType(key);
      return defaultType ? defaultType.default || 0 : 0;
    }
    key = !camelCaseAttributes.has(key) ? camelToDash(key) : key;
    return instance.getAttribute(key);
  }
  scrapeMotionValuesFromProps(props, prevProps, visualElement) {
    return scrapeMotionValuesFromProps(props, prevProps, visualElement);
  }
  build(renderState, latestValues, props) {
    buildSVGAttrs(renderState, latestValues, this.isSVGTag, props.transformTemplate);
  }
  renderInstance(instance, renderState, styleProp, projection) {
    renderSVG(instance, renderState, styleProp, projection);
  }
  mount(instance) {
    this.isSVGTag = isSVGTag(instance.tagName);
    super.mount(instance);
  }
}
const createDomVisualElement = (Component, options) => {
  return isSVGComponent(Component) ? new SVGVisualElement(options) : new HTMLVisualElement(options, {
    allowProjection: Component !== Fragment$1
  });
};
const domAnimation = {
  renderer: createDomVisualElement,
  ...animations,
  ...gestureAnimations
};
function useMotionValueEvent(value, event, callback) {
  useInsertionEffect(() => value.on(event, callback), [value, event, callback]);
}
function observeTimeline(update, timeline) {
  let prevProgress;
  const onFrame = () => {
    const { currentTime } = timeline;
    const percentage = currentTime === null ? 0 : currentTime.value;
    const progress2 = percentage / 100;
    if (prevProgress !== progress2) {
      update(progress2);
    }
    prevProgress = progress2;
  };
  frame.update(onFrame, true);
  return () => cancelFrame(onFrame);
}
const resizeHandlers = /* @__PURE__ */ new WeakMap();
let observer;
function getElementSize(target, borderBoxSize) {
  if (borderBoxSize) {
    const { inlineSize, blockSize } = borderBoxSize[0];
    return { width: inlineSize, height: blockSize };
  } else if (target instanceof SVGElement && "getBBox" in target) {
    return target.getBBox();
  } else {
    return {
      width: target.offsetWidth,
      height: target.offsetHeight
    };
  }
}
function notifyTarget({ target, contentRect, borderBoxSize }) {
  var _a;
  (_a = resizeHandlers.get(target)) === null || _a === void 0 ? void 0 : _a.forEach((handler) => {
    handler({
      target,
      contentSize: contentRect,
      get size() {
        return getElementSize(target, borderBoxSize);
      }
    });
  });
}
function notifyAll(entries) {
  entries.forEach(notifyTarget);
}
function createResizeObserver() {
  if (typeof ResizeObserver === "undefined")
    return;
  observer = new ResizeObserver(notifyAll);
}
function resizeElement(target, handler) {
  if (!observer)
    createResizeObserver();
  const elements = resolveElements(target);
  elements.forEach((element) => {
    let elementHandlers = resizeHandlers.get(element);
    if (!elementHandlers) {
      elementHandlers = /* @__PURE__ */ new Set();
      resizeHandlers.set(element, elementHandlers);
    }
    elementHandlers.add(handler);
    observer === null || observer === void 0 ? void 0 : observer.observe(element);
  });
  return () => {
    elements.forEach((element) => {
      const elementHandlers = resizeHandlers.get(element);
      elementHandlers === null || elementHandlers === void 0 ? void 0 : elementHandlers.delete(handler);
      if (!(elementHandlers === null || elementHandlers === void 0 ? void 0 : elementHandlers.size)) {
        observer === null || observer === void 0 ? void 0 : observer.unobserve(element);
      }
    });
  };
}
const windowCallbacks = /* @__PURE__ */ new Set();
let windowResizeHandler;
function createWindowResizeHandler() {
  windowResizeHandler = () => {
    const size = {
      width: window.innerWidth,
      height: window.innerHeight
    };
    const info = {
      target: window,
      size,
      contentSize: size
    };
    windowCallbacks.forEach((callback) => callback(info));
  };
  window.addEventListener("resize", windowResizeHandler);
}
function resizeWindow(callback) {
  windowCallbacks.add(callback);
  if (!windowResizeHandler)
    createWindowResizeHandler();
  return () => {
    windowCallbacks.delete(callback);
    if (!windowCallbacks.size && windowResizeHandler) {
      windowResizeHandler = void 0;
    }
  };
}
function resize(a, b) {
  return typeof a === "function" ? resizeWindow(a) : resizeElement(a, b);
}
const maxElapsed = 50;
const createAxisInfo = () => ({
  current: 0,
  offset: [],
  progress: 0,
  scrollLength: 0,
  targetOffset: 0,
  targetLength: 0,
  containerLength: 0,
  velocity: 0
});
const createScrollInfo = () => ({
  time: 0,
  x: createAxisInfo(),
  y: createAxisInfo()
});
const keys = {
  x: {
    length: "Width",
    position: "Left"
  },
  y: {
    length: "Height",
    position: "Top"
  }
};
function updateAxisInfo(element, axisName, info, time2) {
  const axis = info[axisName];
  const { length, position } = keys[axisName];
  const prev = axis.current;
  const prevTime = info.time;
  axis.current = element[`scroll${position}`];
  axis.scrollLength = element[`scroll${length}`] - element[`client${length}`];
  axis.offset.length = 0;
  axis.offset[0] = 0;
  axis.offset[1] = axis.scrollLength;
  axis.progress = /* @__PURE__ */ progress(0, axis.scrollLength, axis.current);
  const elapsed = time2 - prevTime;
  axis.velocity = elapsed > maxElapsed ? 0 : velocityPerSecond(axis.current - prev, elapsed);
}
function updateScrollInfo(element, info, time2) {
  updateAxisInfo(element, "x", info, time2);
  updateAxisInfo(element, "y", info, time2);
  info.time = time2;
}
function calcInset(element, container) {
  const inset = { x: 0, y: 0 };
  let current = element;
  while (current && current !== container) {
    if (current instanceof HTMLElement) {
      inset.x += current.offsetLeft;
      inset.y += current.offsetTop;
      current = current.offsetParent;
    } else if (current.tagName === "svg") {
      const svgBoundingBox = current.getBoundingClientRect();
      current = current.parentElement;
      const parentBoundingBox = current.getBoundingClientRect();
      inset.x += svgBoundingBox.left - parentBoundingBox.left;
      inset.y += svgBoundingBox.top - parentBoundingBox.top;
    } else if (current instanceof SVGGraphicsElement) {
      const { x, y } = current.getBBox();
      inset.x += x;
      inset.y += y;
      let svg = null;
      let parent = current.parentNode;
      while (!svg) {
        if (parent.tagName === "svg") {
          svg = parent;
        }
        parent = current.parentNode;
      }
      current = svg;
    } else {
      break;
    }
  }
  return inset;
}
const namedEdges = {
  start: 0,
  center: 0.5,
  end: 1
};
function resolveEdge(edge, length, inset = 0) {
  let delta = 0;
  if (edge in namedEdges) {
    edge = namedEdges[edge];
  }
  if (typeof edge === "string") {
    const asNumber = parseFloat(edge);
    if (edge.endsWith("px")) {
      delta = asNumber;
    } else if (edge.endsWith("%")) {
      edge = asNumber / 100;
    } else if (edge.endsWith("vw")) {
      delta = asNumber / 100 * document.documentElement.clientWidth;
    } else if (edge.endsWith("vh")) {
      delta = asNumber / 100 * document.documentElement.clientHeight;
    } else {
      edge = asNumber;
    }
  }
  if (typeof edge === "number") {
    delta = length * edge;
  }
  return inset + delta;
}
const defaultOffset = [0, 0];
function resolveOffset(offset, containerLength, targetLength, targetInset) {
  let offsetDefinition = Array.isArray(offset) ? offset : defaultOffset;
  let targetPoint = 0;
  let containerPoint = 0;
  if (typeof offset === "number") {
    offsetDefinition = [offset, offset];
  } else if (typeof offset === "string") {
    offset = offset.trim();
    if (offset.includes(" ")) {
      offsetDefinition = offset.split(" ");
    } else {
      offsetDefinition = [offset, namedEdges[offset] ? offset : `0`];
    }
  }
  targetPoint = resolveEdge(offsetDefinition[0], targetLength, targetInset);
  containerPoint = resolveEdge(offsetDefinition[1], containerLength);
  return targetPoint - containerPoint;
}
const ScrollOffset = {
  All: [
    [0, 0],
    [1, 1]
  ]
};
const point = { x: 0, y: 0 };
function getTargetSize(target) {
  return "getBBox" in target && target.tagName !== "svg" ? target.getBBox() : { width: target.clientWidth, height: target.clientHeight };
}
function resolveOffsets(container, info, options) {
  const { offset: offsetDefinition = ScrollOffset.All } = options;
  const { target = container, axis = "y" } = options;
  const lengthLabel = axis === "y" ? "height" : "width";
  const inset = target !== container ? calcInset(target, container) : point;
  const targetSize = target === container ? { width: container.scrollWidth, height: container.scrollHeight } : getTargetSize(target);
  const containerSize = {
    width: container.clientWidth,
    height: container.clientHeight
  };
  info[axis].offset.length = 0;
  let hasChanged = !info[axis].interpolate;
  const numOffsets = offsetDefinition.length;
  for (let i2 = 0; i2 < numOffsets; i2++) {
    const offset = resolveOffset(offsetDefinition[i2], containerSize[lengthLabel], targetSize[lengthLabel], inset[axis]);
    if (!hasChanged && offset !== info[axis].interpolatorOffsets[i2]) {
      hasChanged = true;
    }
    info[axis].offset[i2] = offset;
  }
  if (hasChanged) {
    info[axis].interpolate = interpolate(info[axis].offset, defaultOffset$1(offsetDefinition), { clamp: false });
    info[axis].interpolatorOffsets = [...info[axis].offset];
  }
  info[axis].progress = clamp(0, 1, info[axis].interpolate(info[axis].current));
}
function measure(container, target = container, info) {
  info.x.targetOffset = 0;
  info.y.targetOffset = 0;
  if (target !== container) {
    let node = target;
    while (node && node !== container) {
      info.x.targetOffset += node.offsetLeft;
      info.y.targetOffset += node.offsetTop;
      node = node.offsetParent;
    }
  }
  info.x.targetLength = target === container ? target.scrollWidth : target.clientWidth;
  info.y.targetLength = target === container ? target.scrollHeight : target.clientHeight;
  info.x.containerLength = container.clientWidth;
  info.y.containerLength = container.clientHeight;
  if (process.env.NODE_ENV !== "production") {
    if (container && target && target !== container) {
      warnOnce(getComputedStyle(container).position !== "static", "Please ensure that the container has a non-static position, like 'relative', 'fixed', or 'absolute' to ensure scroll offset is calculated correctly.");
    }
  }
}
function createOnScrollHandler(element, onScroll, info, options = {}) {
  return {
    measure: () => measure(element, options.target, info),
    update: (time2) => {
      updateScrollInfo(element, info, time2);
      if (options.offset || options.target) {
        resolveOffsets(element, info, options);
      }
    },
    notify: () => onScroll(info)
  };
}
const scrollListeners = /* @__PURE__ */ new WeakMap();
const resizeListeners = /* @__PURE__ */ new WeakMap();
const onScrollHandlers = /* @__PURE__ */ new WeakMap();
const getEventTarget = (element) => element === document.documentElement ? window : element;
function scrollInfo(onScroll, { container = document.documentElement, ...options } = {}) {
  let containerHandlers = onScrollHandlers.get(container);
  if (!containerHandlers) {
    containerHandlers = /* @__PURE__ */ new Set();
    onScrollHandlers.set(container, containerHandlers);
  }
  const info = createScrollInfo();
  const containerHandler = createOnScrollHandler(container, onScroll, info, options);
  containerHandlers.add(containerHandler);
  if (!scrollListeners.has(container)) {
    const measureAll = () => {
      for (const handler of containerHandlers)
        handler.measure();
    };
    const updateAll = () => {
      for (const handler of containerHandlers) {
        handler.update(frameData.timestamp);
      }
    };
    const notifyAll2 = () => {
      for (const handler of containerHandlers)
        handler.notify();
    };
    const listener2 = () => {
      frame.read(measureAll, false, true);
      frame.read(updateAll, false, true);
      frame.update(notifyAll2, false, true);
    };
    scrollListeners.set(container, listener2);
    const target = getEventTarget(container);
    window.addEventListener("resize", listener2, { passive: true });
    if (container !== document.documentElement) {
      resizeListeners.set(container, resize(container, listener2));
    }
    target.addEventListener("scroll", listener2, { passive: true });
  }
  const listener = scrollListeners.get(container);
  frame.read(listener, false, true);
  return () => {
    var _a;
    cancelFrame(listener);
    const currentHandlers = onScrollHandlers.get(container);
    if (!currentHandlers)
      return;
    currentHandlers.delete(containerHandler);
    if (currentHandlers.size)
      return;
    const scrollListener = scrollListeners.get(container);
    scrollListeners.delete(container);
    if (scrollListener) {
      getEventTarget(container).removeEventListener("scroll", scrollListener);
      (_a = resizeListeners.get(container)) === null || _a === void 0 ? void 0 : _a();
      window.removeEventListener("resize", scrollListener);
    }
  };
}
function scrollTimelineFallback({ source, container, axis = "y" }) {
  if (source)
    container = source;
  const currentTime = { value: 0 };
  const cancel = scrollInfo((info) => {
    currentTime.value = info[axis].progress * 100;
  }, { container, axis });
  return { currentTime, cancel };
}
const timelineCache = /* @__PURE__ */ new Map();
function getTimeline({ source, container = document.documentElement, axis = "y" } = {}) {
  if (source)
    container = source;
  if (!timelineCache.has(container)) {
    timelineCache.set(container, {});
  }
  const elementCache = timelineCache.get(container);
  if (!elementCache[axis]) {
    elementCache[axis] = supportsScrollTimeline() ? new ScrollTimeline({ source: container, axis }) : scrollTimelineFallback({ source: container, axis });
  }
  return elementCache[axis];
}
function isOnScrollWithInfo(onScroll) {
  return onScroll.length === 2;
}
function needsElementTracking(options) {
  return options && (options.target || options.offset);
}
function scrollFunction(onScroll, options) {
  if (isOnScrollWithInfo(onScroll) || needsElementTracking(options)) {
    return scrollInfo((info) => {
      onScroll(info[options.axis].progress, info);
    }, options);
  } else {
    return observeTimeline(onScroll, getTimeline(options));
  }
}
function scrollAnimation(animation, options) {
  animation.flatten();
  if (needsElementTracking(options)) {
    animation.pause();
    return scrollInfo((info) => {
      animation.time = animation.duration * info[options.axis].progress;
    }, options);
  } else {
    const timeline = getTimeline(options);
    if (animation.attachTimeline) {
      return animation.attachTimeline(timeline, (valueAnimation) => {
        valueAnimation.pause();
        return observeTimeline((progress2) => {
          valueAnimation.time = valueAnimation.duration * progress2;
        }, timeline);
      });
    } else {
      return noop;
    }
  }
}
function scroll(onScroll, { axis = "y", ...options } = {}) {
  const optionsWithDefaults = { axis, ...options };
  return typeof onScroll === "function" ? scrollFunction(onScroll, optionsWithDefaults) : scrollAnimation(onScroll, optionsWithDefaults);
}
function refWarning(name, ref) {
  warning(Boolean(!ref || ref.current), `You have defined a ${name} options but the provided ref is not yet hydrated, probably because it's defined higher up the tree. Try calling useScroll() in the same component as the ref, or setting its \`layoutEffect: false\` option.`);
}
const createScrollMotionValues = () => ({
  scrollX: motionValue(0),
  scrollY: motionValue(0),
  scrollXProgress: motionValue(0),
  scrollYProgress: motionValue(0)
});
function useScroll({ container, target, layoutEffect = true, ...options } = {}) {
  const values = useConstant(createScrollMotionValues);
  const useLifecycleEffect = layoutEffect ? useIsomorphicLayoutEffect : useEffect;
  useLifecycleEffect(() => {
    refWarning("target", target);
    refWarning("container", container);
    return scroll((_progress, { x, y }) => {
      values.scrollX.set(x.current);
      values.scrollXProgress.set(x.progress);
      values.scrollY.set(y.current);
      values.scrollYProgress.set(y.progress);
    }, {
      ...options,
      container: (container === null || container === void 0 ? void 0 : container.current) || void 0,
      target: (target === null || target === void 0 ? void 0 : target.current) || void 0
    });
  }, [container, target, JSON.stringify(options.offset)]);
  return values;
}
function useMotionValue(initial2) {
  const value = useConstant(() => motionValue(initial2));
  const { isStatic } = useContext(MotionConfigContext);
  if (isStatic) {
    const [, setLatest] = useState(initial2);
    useEffect(() => value.on("change", setLatest), []);
  }
  return value;
}
function useCombineMotionValues(values, combineValues) {
  const value = useMotionValue(combineValues());
  const updateValue = () => value.set(combineValues());
  updateValue();
  useIsomorphicLayoutEffect(() => {
    const scheduleUpdate = () => frame.preRender(updateValue, false, true);
    const subscriptions = values.map((v) => v.on("change", scheduleUpdate));
    return () => {
      subscriptions.forEach((unsubscribe) => unsubscribe());
      cancelFrame(updateValue);
    };
  });
  return value;
}
function toNumber(v) {
  if (typeof v === "number")
    return v;
  return parseFloat(v);
}
function useSpring(source, config = {}) {
  const { isStatic } = useContext(MotionConfigContext);
  const activeSpringAnimation = useRef(null);
  const value = useMotionValue(isMotionValue(source) ? toNumber(source.get()) : source);
  const latestValue = useRef(value.get());
  const latestSetter = useRef(() => {
  });
  const startAnimation = () => {
    const animation = activeSpringAnimation.current;
    if (animation && animation.time === 0) {
      animation.sample(frameData.delta);
    }
    stopAnimation();
    activeSpringAnimation.current = animateValue({
      keyframes: [value.get(), latestValue.current],
      velocity: value.getVelocity(),
      type: "spring",
      restDelta: 1e-3,
      restSpeed: 0.01,
      ...config,
      onUpdate: latestSetter.current
    });
  };
  const stopAnimation = () => {
    if (activeSpringAnimation.current) {
      activeSpringAnimation.current.stop();
    }
  };
  useInsertionEffect(() => {
    return value.attach((v, set) => {
      if (isStatic)
        return set(v);
      latestValue.current = v;
      latestSetter.current = set;
      frame.update(startAnimation);
      return value.get();
    }, stopAnimation);
  }, [JSON.stringify(config)]);
  useIsomorphicLayoutEffect(() => {
    if (isMotionValue(source)) {
      return source.on("change", (v) => value.set(toNumber(v)));
    }
  }, [value]);
  return value;
}
const isCustomValueType = (v) => {
  return v && typeof v === "object" && v.mix;
};
const getMixer = (v) => isCustomValueType(v) ? v.mix : void 0;
function transform(...args) {
  const useImmediate = !Array.isArray(args[0]);
  const argOffset = useImmediate ? 0 : -1;
  const inputValue = args[0 + argOffset];
  const inputRange = args[1 + argOffset];
  const outputRange = args[2 + argOffset];
  const options = args[3 + argOffset];
  const interpolator = interpolate(inputRange, outputRange, {
    mixer: getMixer(outputRange[0]),
    ...options
  });
  return useImmediate ? interpolator(inputValue) : interpolator;
}
function useComputed(compute) {
  collectMotionValues.current = [];
  compute();
  const value = useCombineMotionValues(collectMotionValues.current, compute);
  collectMotionValues.current = void 0;
  return value;
}
function useTransform(input, inputRangeOrTransformer, outputRange, options) {
  if (typeof input === "function") {
    return useComputed(input);
  }
  const transformer = typeof inputRangeOrTransformer === "function" ? inputRangeOrTransformer : transform(inputRangeOrTransformer, outputRange, options);
  return Array.isArray(input) ? useListTransform(input, transformer) : useListTransform([input], ([latest]) => transformer(latest));
}
function useListTransform(values, transformer) {
  const latest = useConstant(() => []);
  return useCombineMotionValues(values, () => {
    latest.length = 0;
    const numValues = values.length;
    for (let i2 = 0; i2 < numValues; i2++) {
      latest[i2] = values[i2].get();
    }
    return transformer(latest);
  });
}
function useReducedMotion() {
  !hasReducedMotionListener.current && initPrefersReducedMotion();
  const [shouldReduceMotion] = useState(prefersReducedMotion.current);
  if (process.env.NODE_ENV !== "production") {
    warnOnce(shouldReduceMotion !== true, "You have Reduced Motion enabled on your device. Animations may not appear as expected.");
  }
  return shouldReduceMotion;
}
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const toKebabCase = (string) => string.replace(/([a-z0-9])([A-Z])/g, "$1-$2").toLowerCase();
const mergeClasses = (...classes) => classes.filter((className, index, array) => {
  return Boolean(className) && className.trim() !== "" && array.indexOf(className) === index;
}).join(" ").trim();
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
var defaultAttributes = {
  xmlns: "http://www.w3.org/2000/svg",
  width: 24,
  height: 24,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round",
  strokeLinejoin: "round"
};
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const Icon = forwardRef(
  ({
    color: color2 = "currentColor",
    size = 24,
    strokeWidth = 2,
    absoluteStrokeWidth,
    className = "",
    children,
    iconNode,
    ...rest
  }, ref) => {
    return createElement(
      "svg",
      {
        ref,
        ...defaultAttributes,
        width: size,
        height: size,
        stroke: color2,
        strokeWidth: absoluteStrokeWidth ? Number(strokeWidth) * 24 / Number(size) : strokeWidth,
        className: mergeClasses("lucide", className),
        ...rest
      },
      [
        ...iconNode.map(([tag, attrs]) => createElement(tag, attrs)),
        ...Array.isArray(children) ? children : [children]
      ]
    );
  }
);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const createLucideIcon = (iconName, iconNode) => {
  const Component = forwardRef(
    ({ className, ...props }, ref) => createElement(Icon, {
      ref,
      iconNode,
      className: mergeClasses(`lucide-${toKebabCase(iconName)}`, className),
      ...props
    })
  );
  Component.displayName = `${iconName}`;
  return Component;
};
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const ArrowRight = createLucideIcon("ArrowRight", [
  ["path", { d: "M5 12h14", key: "1ays0h" }],
  ["path", { d: "m12 5 7 7-7 7", key: "xquz4c" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const ArrowUpRight = createLucideIcon("ArrowUpRight", [
  ["path", { d: "M7 7h10v10", key: "1tivn9" }],
  ["path", { d: "M7 17 17 7", key: "1vkiza" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const Beer = createLucideIcon("Beer", [
  ["path", { d: "M17 11h1a3 3 0 0 1 0 6h-1", key: "1yp76v" }],
  ["path", { d: "M9 12v6", key: "1u1cab" }],
  ["path", { d: "M13 12v6", key: "1sugkk" }],
  [
    "path",
    {
      d: "M14 7.5c-1 0-1.44.5-3 .5s-2-.5-3-.5-1.72.5-2.5.5a2.5 2.5 0 0 1 0-5c.78 0 1.57.5 2.5.5S9.44 2 11 2s2 1.5 3 1.5 1.72-.5 2.5-.5a2.5 2.5 0 0 1 0 5c-.78 0-1.5-.5-2.5-.5Z",
      key: "1510fo"
    }
  ],
  ["path", { d: "M5 8v12a2 2 0 0 0 2 2h8a2 2 0 0 0 2-2V8", key: "19jb7n" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const BookOpenCheck = createLucideIcon("BookOpenCheck", [
  ["path", { d: "M12 21V7", key: "gj6g52" }],
  ["path", { d: "m16 12 2 2 4-4", key: "mdajum" }],
  [
    "path",
    {
      d: "M22 6V4a1 1 0 0 0-1-1h-5a4 4 0 0 0-4 4 4 4 0 0 0-4-4H3a1 1 0 0 0-1 1v13a1 1 0 0 0 1 1h6a3 3 0 0 1 3 3 3 3 0 0 1 3-3h6a1 1 0 0 0 1-1v-1.3",
      key: "8arnkb"
    }
  ]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const Boxes = createLucideIcon("Boxes", [
  [
    "path",
    {
      d: "M2.97 12.92A2 2 0 0 0 2 14.63v3.24a2 2 0 0 0 .97 1.71l3 1.8a2 2 0 0 0 2.06 0L12 19v-5.5l-5-3-4.03 2.42Z",
      key: "lc1i9w"
    }
  ],
  ["path", { d: "m7 16.5-4.74-2.85", key: "1o9zyk" }],
  ["path", { d: "m7 16.5 5-3", key: "va8pkn" }],
  ["path", { d: "M7 16.5v5.17", key: "jnp8gn" }],
  [
    "path",
    {
      d: "M12 13.5V19l3.97 2.38a2 2 0 0 0 2.06 0l3-1.8a2 2 0 0 0 .97-1.71v-3.24a2 2 0 0 0-.97-1.71L17 10.5l-5 3Z",
      key: "8zsnat"
    }
  ],
  ["path", { d: "m17 16.5-5-3", key: "8arw3v" }],
  ["path", { d: "m17 16.5 4.74-2.85", key: "8rfmw" }],
  ["path", { d: "M17 16.5v5.17", key: "k6z78m" }],
  [
    "path",
    {
      d: "M7.97 4.42A2 2 0 0 0 7 6.13v4.37l5 3 5-3V6.13a2 2 0 0 0-.97-1.71l-3-1.8a2 2 0 0 0-2.06 0l-3 1.8Z",
      key: "1xygjf"
    }
  ],
  ["path", { d: "M12 8 7.26 5.15", key: "1vbdud" }],
  ["path", { d: "m12 8 4.74-2.85", key: "3rx089" }],
  ["path", { d: "M12 13.5V8", key: "1io7kd" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const BriefcaseBusiness = createLucideIcon("BriefcaseBusiness", [
  ["path", { d: "M12 12h.01", key: "1mp3jc" }],
  ["path", { d: "M16 6V4a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2", key: "1ksdt3" }],
  ["path", { d: "M22 13a18.15 18.15 0 0 1-20 0", key: "12hx5q" }],
  ["rect", { width: "20", height: "14", x: "2", y: "6", rx: "2", key: "i6l2r4" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const CalendarClock = createLucideIcon("CalendarClock", [
  ["path", { d: "M21 7.5V6a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h3.5", key: "1osxxc" }],
  ["path", { d: "M16 2v4", key: "4m81vk" }],
  ["path", { d: "M8 2v4", key: "1cmpym" }],
  ["path", { d: "M3 10h5", key: "r794hk" }],
  ["path", { d: "M17.5 17.5 16 16.3V14", key: "akvzfd" }],
  ["circle", { cx: "16", cy: "16", r: "6", key: "qoo3c4" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const CalendarX2 = createLucideIcon("CalendarX2", [
  ["path", { d: "M8 2v4", key: "1cmpym" }],
  ["path", { d: "M16 2v4", key: "4m81vk" }],
  ["path", { d: "M21 13V6a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h8", key: "3spt84" }],
  ["path", { d: "M3 10h18", key: "8toen8" }],
  ["path", { d: "m17 22 5-5", key: "1k6ppv" }],
  ["path", { d: "m17 17 5 5", key: "p7ous7" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const Calendar = createLucideIcon("Calendar", [
  ["path", { d: "M8 2v4", key: "1cmpym" }],
  ["path", { d: "M16 2v4", key: "4m81vk" }],
  ["rect", { width: "18", height: "18", x: "3", y: "4", rx: "2", key: "1hopcy" }],
  ["path", { d: "M3 10h18", key: "8toen8" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const ChartNoAxesCombined = createLucideIcon("ChartNoAxesCombined", [
  ["path", { d: "M12 16v5", key: "zza2cw" }],
  ["path", { d: "M16 14v7", key: "1g90b9" }],
  ["path", { d: "M20 10v11", key: "1iqoj0" }],
  [
    "path",
    { d: "m22 3-8.646 8.646a.5.5 0 0 1-.708 0L9.354 8.354a.5.5 0 0 0-.707 0L2 15", key: "1fw8x9" }
  ],
  ["path", { d: "M4 18v3", key: "1yp0dc" }],
  ["path", { d: "M8 14v7", key: "n3cwzv" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const Check = createLucideIcon("Check", [["path", { d: "M20 6 9 17l-5-5", key: "1gmf2c" }]]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const ChefHat = createLucideIcon("ChefHat", [
  [
    "path",
    {
      d: "M17 21a1 1 0 0 0 1-1v-5.35c0-.457.316-.844.727-1.041a4 4 0 0 0-2.134-7.589 5 5 0 0 0-9.186 0 4 4 0 0 0-2.134 7.588c.411.198.727.585.727 1.041V20a1 1 0 0 0 1 1Z",
      key: "1qvrer"
    }
  ],
  ["path", { d: "M6 17h12", key: "1jwigz" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const ChevronDown = createLucideIcon("ChevronDown", [
  ["path", { d: "m6 9 6 6 6-6", key: "qrunsl" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const ClipboardList = createLucideIcon("ClipboardList", [
  ["rect", { width: "8", height: "4", x: "8", y: "2", rx: "1", ry: "1", key: "tgr4d6" }],
  [
    "path",
    {
      d: "M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2",
      key: "116196"
    }
  ],
  ["path", { d: "M12 11h4", key: "1jrz19" }],
  ["path", { d: "M12 16h4", key: "n85exb" }],
  ["path", { d: "M8 11h.01", key: "1dfujw" }],
  ["path", { d: "M8 16h.01", key: "18s6g9" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const CodeXml = createLucideIcon("CodeXml", [
  ["path", { d: "m18 16 4-4-4-4", key: "1inbqp" }],
  ["path", { d: "m6 8-4 4 4 4", key: "15zrgr" }],
  ["path", { d: "m14.5 4-5 16", key: "e7oirm" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const Compass = createLucideIcon("Compass", [
  [
    "path",
    {
      d: "m16.24 7.76-1.804 5.411a2 2 0 0 1-1.265 1.265L7.76 16.24l1.804-5.411a2 2 0 0 1 1.265-1.265z",
      key: "9ktpf1"
    }
  ],
  ["circle", { cx: "12", cy: "12", r: "10", key: "1mglay" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const CreditCard = createLucideIcon("CreditCard", [
  ["rect", { width: "20", height: "14", x: "2", y: "5", rx: "2", key: "ynyp8z" }],
  ["line", { x1: "2", x2: "22", y1: "10", y2: "10", key: "1b3vmo" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const EyeOff = createLucideIcon("EyeOff", [
  [
    "path",
    {
      d: "M10.733 5.076a10.744 10.744 0 0 1 11.205 6.575 1 1 0 0 1 0 .696 10.747 10.747 0 0 1-1.444 2.49",
      key: "ct8e1f"
    }
  ],
  ["path", { d: "M14.084 14.158a3 3 0 0 1-4.242-4.242", key: "151rxh" }],
  [
    "path",
    {
      d: "M17.479 17.499a10.75 10.75 0 0 1-15.417-5.151 1 1 0 0 1 0-.696 10.75 10.75 0 0 1 4.446-5.143",
      key: "13bj9a"
    }
  ],
  ["path", { d: "m2 2 20 20", key: "1ooewy" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const Lightbulb = createLucideIcon("Lightbulb", [
  [
    "path",
    {
      d: "M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5",
      key: "1gvzjb"
    }
  ],
  ["path", { d: "M9 18h6", key: "x1upvd" }],
  ["path", { d: "M10 22h4", key: "ceow96" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const Linkedin = createLucideIcon("Linkedin", [
  [
    "path",
    {
      d: "M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z",
      key: "c2jq9f"
    }
  ],
  ["rect", { width: "4", height: "12", x: "2", y: "9", key: "mk3on5" }],
  ["circle", { cx: "4", cy: "4", r: "2", key: "bt5ra8" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const Mail = createLucideIcon("Mail", [
  ["rect", { width: "20", height: "16", x: "2", y: "4", rx: "2", key: "18n3k1" }],
  ["path", { d: "m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7", key: "1ocrg3" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const Menu = createLucideIcon("Menu", [
  ["line", { x1: "4", x2: "20", y1: "12", y2: "12", key: "1e0a9i" }],
  ["line", { x1: "4", x2: "20", y1: "6", y2: "6", key: "1owob3" }],
  ["line", { x1: "4", x2: "20", y1: "18", y2: "18", key: "yk5zj1" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const MessageCircle = createLucideIcon("MessageCircle", [
  ["path", { d: "M7.9 20A9 9 0 1 0 4 16.1L2 22Z", key: "vv11sd" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const MessageSquare = createLucideIcon("MessageSquare", [
  ["path", { d: "M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z", key: "1lielz" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const Minus = createLucideIcon("Minus", [["path", { d: "M5 12h14", key: "1ays0h" }]]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const Network = createLucideIcon("Network", [
  ["rect", { x: "16", y: "16", width: "6", height: "6", rx: "1", key: "4q2zg0" }],
  ["rect", { x: "2", y: "16", width: "6", height: "6", rx: "1", key: "8cvhb9" }],
  ["rect", { x: "9", y: "2", width: "6", height: "6", rx: "1", key: "1egb70" }],
  ["path", { d: "M5 16v-3a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v3", key: "1jsf9p" }],
  ["path", { d: "M12 12V8", key: "2874zd" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const PackageOpen = createLucideIcon("PackageOpen", [
  ["path", { d: "M12 22v-9", key: "x3hkom" }],
  [
    "path",
    {
      d: "M15.17 2.21a1.67 1.67 0 0 1 1.63 0L21 4.57a1.93 1.93 0 0 1 0 3.36L8.82 14.79a1.655 1.655 0 0 1-1.64 0L3 12.43a1.93 1.93 0 0 1 0-3.36z",
      key: "2ntwy6"
    }
  ],
  [
    "path",
    {
      d: "M20 13v3.87a2.06 2.06 0 0 1-1.11 1.83l-6 3.08a1.93 1.93 0 0 1-1.78 0l-6-3.08A2.06 2.06 0 0 1 4 16.87V13",
      key: "1pmm1c"
    }
  ],
  [
    "path",
    {
      d: "M21 12.43a1.93 1.93 0 0 0 0-3.36L8.83 2.2a1.64 1.64 0 0 0-1.63 0L3 4.57a1.93 1.93 0 0 0 0 3.36l12.18 6.86a1.636 1.636 0 0 0 1.63 0z",
      key: "12ttoo"
    }
  ]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const PackageSearch = createLucideIcon("PackageSearch", [
  [
    "path",
    {
      d: "M21 10V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l2-1.14",
      key: "e7tb2h"
    }
  ],
  ["path", { d: "m7.5 4.27 9 5.15", key: "1c824w" }],
  ["polyline", { points: "3.29 7 12 12 20.71 7", key: "ousv84" }],
  ["line", { x1: "12", x2: "12", y1: "22", y2: "12", key: "a4e8g8" }],
  ["circle", { cx: "18.5", cy: "15.5", r: "2.5", key: "b5zd12" }],
  ["path", { d: "M20.27 17.27 22 19", key: "1l4muz" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const PackageX = createLucideIcon("PackageX", [
  [
    "path",
    {
      d: "M21 10V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l2-1.14",
      key: "e7tb2h"
    }
  ],
  ["path", { d: "m7.5 4.27 9 5.15", key: "1c824w" }],
  ["polyline", { points: "3.29 7 12 12 20.71 7", key: "ousv84" }],
  ["line", { x1: "12", x2: "12", y1: "22", y2: "12", key: "a4e8g8" }],
  ["path", { d: "m17 13 5 5m-5 0 5-5", key: "im3w4b" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const Package = createLucideIcon("Package", [
  [
    "path",
    {
      d: "M11 21.73a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73z",
      key: "1a0edw"
    }
  ],
  ["path", { d: "M12 22V12", key: "d0xqtd" }],
  ["path", { d: "m3.3 7 7.703 4.734a2 2 0 0 0 1.994 0L20.7 7", key: "yx3hmr" }],
  ["path", { d: "m7.5 4.27 9 5.15", key: "1c824w" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const Phone = createLucideIcon("Phone", [
  [
    "path",
    {
      d: "M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z",
      key: "foiqr5"
    }
  ]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const Plug = createLucideIcon("Plug", [
  ["path", { d: "M12 22v-5", key: "1ega77" }],
  ["path", { d: "M9 8V2", key: "14iosj" }],
  ["path", { d: "M15 8V2", key: "18g5xt" }],
  ["path", { d: "M18 8v5a4 4 0 0 1-4 4h-4a4 4 0 0 1-4-4V8Z", key: "osxo6l" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const ReceiptText = createLucideIcon("ReceiptText", [
  [
    "path",
    { d: "M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1Z", key: "q3az6g" }
  ],
  ["path", { d: "M14 8H8", key: "1l3xfs" }],
  ["path", { d: "M16 12H8", key: "1fr5h0" }],
  ["path", { d: "M13 16H8", key: "wsln4y" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const ScanBarcode = createLucideIcon("ScanBarcode", [
  ["path", { d: "M3 7V5a2 2 0 0 1 2-2h2", key: "aa7l1z" }],
  ["path", { d: "M17 3h2a2 2 0 0 1 2 2v2", key: "4qcy5o" }],
  ["path", { d: "M21 17v2a2 2 0 0 1-2 2h-2", key: "6vwrx8" }],
  ["path", { d: "M7 21H5a2 2 0 0 1-2-2v-2", key: "ioqczr" }],
  ["path", { d: "M8 7v10", key: "23sfjj" }],
  ["path", { d: "M12 7v10", key: "jspqdw" }],
  ["path", { d: "M17 7v10", key: "578dap" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const ShieldCheck = createLucideIcon("ShieldCheck", [
  [
    "path",
    {
      d: "M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z",
      key: "oel41y"
    }
  ],
  ["path", { d: "m9 12 2 2 4-4", key: "dzmm74" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const Ship = createLucideIcon("Ship", [
  ["path", { d: "M12 10.189V14", key: "1p8cqu" }],
  ["path", { d: "M12 2v3", key: "qbqxhf" }],
  ["path", { d: "M19 13V7a2 2 0 0 0-2-2H7a2 2 0 0 0-2 2v6", key: "qpkstq" }],
  [
    "path",
    {
      d: "M19.38 20A11.6 11.6 0 0 0 21 14l-8.188-3.639a2 2 0 0 0-1.624 0L3 14a11.6 11.6 0 0 0 2.81 7.76",
      key: "7tigtc"
    }
  ],
  [
    "path",
    {
      d: "M2 21c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1s1.2 1 2.5 1c2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1",
      key: "1924j5"
    }
  ]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const ShoppingBag = createLucideIcon("ShoppingBag", [
  ["path", { d: "M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z", key: "hou9p0" }],
  ["path", { d: "M3 6h18", key: "d0wm0j" }],
  ["path", { d: "M16 10a4 4 0 0 1-8 0", key: "1ltviw" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const ShoppingBasket = createLucideIcon("ShoppingBasket", [
  ["path", { d: "m15 11-1 9", key: "5wnq3a" }],
  ["path", { d: "m19 11-4-7", key: "cnml18" }],
  ["path", { d: "M2 11h20", key: "3eubbj" }],
  ["path", { d: "m3.5 11 1.6 7.4a2 2 0 0 0 2 1.6h9.8a2 2 0 0 0 2-1.6l1.7-7.4", key: "yiazzp" }],
  ["path", { d: "M4.5 15.5h15", key: "13mye1" }],
  ["path", { d: "m5 11 4-7", key: "116ra9" }],
  ["path", { d: "m9 11 1 9", key: "1ojof7" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const Store = createLucideIcon("Store", [
  ["path", { d: "m2 7 4.41-4.41A2 2 0 0 1 7.83 2h8.34a2 2 0 0 1 1.42.59L22 7", key: "ztvudi" }],
  ["path", { d: "M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8", key: "1b2hhj" }],
  ["path", { d: "M15 22v-4a2 2 0 0 0-2-2h-2a2 2 0 0 0-2 2v4", key: "2ebpfo" }],
  ["path", { d: "M2 7h20", key: "1fcdvo" }],
  [
    "path",
    {
      d: "M22 7v3a2 2 0 0 1-2 2a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 16 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 12 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 8 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 4 12a2 2 0 0 1-2-2V7",
      key: "6c3vgh"
    }
  ]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const Timer = createLucideIcon("Timer", [
  ["line", { x1: "10", x2: "14", y1: "2", y2: "2", key: "14vaq8" }],
  ["line", { x1: "12", x2: "15", y1: "14", y2: "11", key: "17fdiu" }],
  ["circle", { cx: "12", cy: "14", r: "8", key: "1e1u0o" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const Truck = createLucideIcon("Truck", [
  ["path", { d: "M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2", key: "wrbu53" }],
  ["path", { d: "M15 18H9", key: "1lyqi6" }],
  [
    "path",
    {
      d: "M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.624l-3.48-4.35A1 1 0 0 0 17.52 8H14",
      key: "lysw3i"
    }
  ],
  ["circle", { cx: "17", cy: "18", r: "2", key: "332jqn" }],
  ["circle", { cx: "7", cy: "18", r: "2", key: "19iecd" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const Twitter = createLucideIcon("Twitter", [
  [
    "path",
    {
      d: "M22 4s-.7 2.1-2 3.4c1.6 10-9.4 17.3-18 11.6 2.2.1 4.4-.6 6-2C3 15.5.5 9.6 3 5c2.2 2.6 5.6 4.1 9 4-.9-4.2 4-6.6 7-3.8 1.1 0 3-1.2 3-1.2z",
      key: "pff0z6"
    }
  ]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const Users = createLucideIcon("Users", [
  ["path", { d: "M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2", key: "1yyitq" }],
  ["circle", { cx: "9", cy: "7", r: "4", key: "nufk8" }],
  ["path", { d: "M22 21v-2a4 4 0 0 0-3-3.87", key: "kshegd" }],
  ["path", { d: "M16 3.13a4 4 0 0 1 0 7.75", key: "1da9ce" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const Utensils = createLucideIcon("Utensils", [
  ["path", { d: "M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2", key: "cjf0a3" }],
  ["path", { d: "M7 2v20", key: "1473qp" }],
  ["path", { d: "M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3Zm0 0v7", key: "j28e5" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const Warehouse = createLucideIcon("Warehouse", [
  [
    "path",
    {
      d: "M22 8.35V20a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8.35A2 2 0 0 1 3.26 6.5l8-3.2a2 2 0 0 1 1.48 0l8 3.2A2 2 0 0 1 22 8.35Z",
      key: "gksnxg"
    }
  ],
  ["path", { d: "M6 18h12", key: "9pbo8z" }],
  ["path", { d: "M6 14h12", key: "4cwo0f" }],
  ["rect", { width: "12", height: "12", x: "6", y: "10", key: "apd30q" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const X = createLucideIcon("X", [
  ["path", { d: "M18 6 6 18", key: "1bl5f8" }],
  ["path", { d: "m6 6 12 12", key: "d8bk6v" }]
]);
/**
 * @license lucide-react v0.468.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */
const Youtube = createLucideIcon("Youtube", [
  [
    "path",
    {
      d: "M2.5 17a24.12 24.12 0 0 1 0-10 2 2 0 0 1 1.4-1.4 49.56 49.56 0 0 1 16.2 0A2 2 0 0 1 21.5 7a24.12 24.12 0 0 1 0 10 2 2 0 0 1-1.4 1.4 49.55 49.55 0 0 1-16.2 0A2 2 0 0 1 2.5 17",
      key: "1q2vi4"
    }
  ],
  ["path", { d: "m10 15 5-3-5-3z", key: "1jp15x" }]
]);
const CONTACT = {
  email: "hello@distrofusion.com",
  phone: "+1 (667) 217-5035",
  phoneHref: "tel:+16672175035"
};
const CTA = {
  title: "Ready to Simplify Your Distribution Business?",
  text: "See how DistroFusion can help your team reduce manual work, improve inventory control, and manage every order with confidence.",
  demo: "Book a Free Demo",
  trial: "Start Free Trial"
};
const NAV = {
  product: { label: "Product", to: "/product" },
  solutions: {
    label: "Solutions",
    to: "/solutions",
    children: [
      { label: "Food Distributors", to: "/solutions/food-distributors" },
      { label: "All Solutions", to: "/solutions" }
    ]
  },
  features: { label: "Features", to: "/features" },
  pricing: { label: "Pricing", to: "/pricing" },
  resources: {
    label: "Resources",
    children: [
      { label: "Help Center", soon: true },
      { label: "Blog", soon: true },
      { label: "FAQ", to: "/pricing#faq" },
      { label: "Product Updates", soon: true }
    ]
  },
  about: { label: "About", to: "/about" },
  contact: { label: "Contact", to: "/contact" },
  cta: { label: "Book a Demo", to: "/book-demo" }
};
const FOOTER = {
  blurb: "The intelligent operating platform built for wholesalers, food distributors, importers, and growing multi-location businesses.",
  social: [
    { label: "Twitter", href: "https://twitter.com/" },
    { label: "LinkedIn", href: "https://linkedin.com/" },
    { label: "YouTube", href: "https://youtube.com/" }
  ],
  columns: [
    {
      title: "Product",
      links: [
        { label: "Features", to: "/features" },
        { label: "Inventory", to: "/features#inventory" },
        { label: "Wholesale Sales", to: "/features#sales" },
        { label: "Warehouse", to: "/features#warehouse" },
        { label: "Delivery", to: "/features#delivery" },
        { label: "Pricing", to: "/pricing" }
      ]
    },
    {
      title: "Solutions",
      links: [
        { label: "Food Distributors", to: "/solutions/food-distributors" },
        { label: "Importers", to: "/solutions" },
        { label: "Small Distributors", to: "/solutions" },
        { label: "Multi-Warehouse", to: "/solutions" },
        { label: "Shopify Businesses", to: "/solutions" }
      ]
    },
    {
      title: "Resources",
      links: [
        { label: "Blog", soon: true },
        { label: "Help Center", soon: true },
        { label: "FAQ", to: "/pricing#faq" },
        { label: "Product Updates", soon: true }
      ]
    },
    {
      title: "Company",
      links: [
        { label: "About", to: "/about" },
        { label: "Contact", to: "/contact" }
      ]
    },
    {
      title: "Legal",
      links: [
        { label: "Privacy", to: "/privacy" },
        { label: "Terms", to: "/terms" },
        { label: "Security", to: "/about#security" }
      ]
    }
  ],
  copyright: "© 2026 DistroFusion. All rights reserved.",
  tagline: "Built for wholesalers, distributors, and importers worldwide."
};
const HOME = {
  eyebrow: "Built for wholesalers, food distributors, importers, suppliers, and growing multi-location businesses.",
  h1Lead: "Run Your Distribution Business From ",
  h1Accent: "One Intelligent Platform",
  lead: "DistroFusion brings inventory, purchasing, wholesale sales, warehouse operations, delivery, customer management, and reporting into one connected system.",
  dashboard: {
    url: "app.distrofusion.com/dashboard",
    nav: ["Dashboard", "Inventory", "Orders", "Deliveries", "Finance"],
    stats: [
      { value: "1,284", label: "Total Orders" },
      { value: "3,421", label: "In Stock Items" },
      { value: "47", label: "Pending Deliveries" }
    ]
  },
  problems: {
    title: "Distribution Operations Become Difficult When Every Team Uses a Different System",
    items: [
      { title: "Inventory Confusion", text: "Sales sells what the warehouse doesn't have. Stock levels are always a guess." },
      { title: "Slow Order Processing", text: "Manual entry and re-keying between systems create delays and costly errors." },
      { title: "Batch and Expiry Risk", text: "Product is lost or recalled due to poor rotation and missing lot records." },
      { title: "Limited Business Visibility", text: "No clear view of real margins, delivery performance, or outstanding balances." }
    ]
  },
  workflow: {
    title: "One Platform. Every Distribution Workflow Connected.",
    text: "From first purchase order to final payment — DistroFusion manages the entire cycle.",
    steps: ["Purchase", "Receive Inventory", "Manage Batches", "Create Sales Order", "Pick and Pack", "Deliver", "Invoice", "Collect Payment"]
  },
  modules: {
    title: "Everything Your Distribution Team Needs",
    text: "Eight connected modules that cover every workflow from the warehouse to the customer's door.",
    learnMore: "Learn More",
    items: [
      { icon: "inventory", title: "Inventory Management", text: "Real-time multi-warehouse tracking with accurate stock levels.", to: "/features#inventory", img: "inventory" },
      { icon: "batch", title: "Batch and Expiry Tracking", text: "FEFO picking and precise lot tracing for compliance.", to: "/features#batch", img: "batch-expiry" },
      { icon: "sales", title: "Wholesale Sales", text: "Custom pricing tiers, quick order entry, and customer portals.", to: "/features#sales", img: "wholesale-sales" },
      { icon: "purchasing", title: "Purchasing and Suppliers", text: "Smart reordering, supplier catalogs, and landed cost tracking.", to: "/features#purchasing", img: "purchasing" },
      { icon: "warehouse", title: "Warehouse Operations", text: "Digital receiving, picking, packing, and bin management.", to: "/features#warehouse", img: "warehouse" },
      { icon: "delivery", title: "Delivery Management", text: "Run planning, route optimization, and proof of delivery.", to: "/features#delivery", img: "delivery" },
      { icon: "finance", title: "Accounts Receivable", text: "Invoice tracking, aging reports, and collection workflows.", to: "/features#finance", img: "finance" },
      { icon: "reporting", title: "Business Analytics", text: "Sales, margin, and operational reporting across all channels.", to: "/features#reporting", img: "reporting" }
    ]
  },
  industries: {
    title: "Built for Businesses Like Yours",
    text: "DistroFusion serves a wide range of wholesale and distribution operations across industries.",
    items: [
      { title: "Food and Grocery Distributors", text: "Manage batches, expiry, and multi-store delivery seamlessly." },
      { title: "Indian and Ethnic Food Distributors", text: "Handle import tracking, specialty SKUs, and wholesale accounts." },
      { title: "Importers and Wholesalers", text: "Track landed costs, supplier orders, and B2B sales in one place." },
      { title: "Beverage Distributors", text: "Route-based delivery, deposit tracking, and account management." },
      { title: "Consumer-Product Distributors", text: "High-volume order processing with accurate batch records." },
      { title: "Restaurant Suppliers", text: "Scheduled deliveries, standing orders, and custom pricing tiers." },
      { title: "Multi-Location Retailers", text: "Stock visibility across every location, synchronized in real time." },
      { title: "Shopify Businesses", text: "Connect your storefront inventory directly to your warehouse." }
    ]
  },
  why: {
    title: "Why Distribution Teams Choose DistroFusion",
    imageAlt: "Distribution warehouse workflow — purchasing, receiving, picking, and delivering",
    items: [
      { title: "Built Around Real Operations", text: "Every workflow in DistroFusion maps directly to how distribution businesses actually work — purchasing, receiving, picking, delivering, and collecting. No abstract modules. No unnecessary complexity." },
      { title: "Start Small and Grow", text: "Begin with what you need today. Add warehouses, teams, and integrations as your business scales. Your plan grows with you — no re-implementation required." },
      { title: "One Source of Truth", text: "Inventory, orders, customers, finances — all connected. When a sale is made, stock updates. When a delivery is confirmed, invoicing follows. No manual reconciliation between systems." },
      { title: "Mobile-Friendly Operations", text: "Warehouse staff scan on mobile. Drivers confirm deliveries from the road. Managers review dashboards from anywhere. DistroFusion is designed for people who aren't always at a desk." }
    ]
  },
  steps: {
    title: "Get Up and Running in Days, Not Months",
    text: "DistroFusion is designed for rapid deployment without expensive implementation consultants.",
    items: [
      { n: "01", title: "Configure Your Business", text: "Set up your warehouses, product catalog, customers, and team. Import your existing data from spreadsheets or your current system." },
      { n: "02", title: "Connect Your Operations", text: "Link your Shopify store, configure delivery routes, and set pricing tiers. Every team gets access to the tools they need." },
      { n: "03", title: "Make Better Decisions", text: "With real-time data across all operations, you can see exactly what's happening in your business and act on it immediately." }
    ]
  },
  integrations: {
    title: "Connects With Your Existing Tools",
    text: "Shopify and email integrations are available now. More integrations launching soon.",
    available: "Available",
    soon: "Coming Soon",
    items: [
      { key: "shopify", title: "Shopify", text: "Sync inventory and orders with your Shopify storefront.", available: true },
      { key: "email", title: "Email", text: "Send invoices, order confirmations, and notifications.", available: true },
      { key: "stripe", title: "Stripe", text: "Accept online payments and manage subscriptions.", available: false },
      { key: "quickbooks", title: "QuickBooks", text: "Sync accounting data and financial reports.", available: false },
      { key: "sms", title: "SMS", text: "Send delivery alerts and order updates via text.", available: false },
      { key: "whatsapp", title: "WhatsApp", text: "Customer and driver communication through WhatsApp.", available: false },
      { key: "barcode", title: "Barcode Scanners", text: "Hardware scanner integration for warehouse operations.", available: false },
      { key: "api", title: "API and Webhooks", text: "Connect any system via our REST API and webhooks.", available: false }
    ]
  },
  pricing: {
    title: "Simple Pricing for Growing Businesses",
    text: "Start small and upgrade as your operations grow.",
    cta: "Book a Demo",
    more: "View full pricing details"
  }
};
const PLANS_FALLBACK = [
  {
    id: "starter",
    name: "Starter",
    description: "Perfect for small distributors getting started",
    limits: { products: 500, users: 3, b2bCustomers: 50, warehouses: 1, shopifyStores: 1 },
    features: ["Inventory management", "Batch & expiry tracking", "Wholesale sales orders", "Basic reporting", "Email support"]
  },
  {
    id: "growth",
    name: "Growth",
    description: "For growing distributors with multiple product lines",
    limits: { products: 2e3, users: 10, b2bCustomers: 250, warehouses: 2, shopifyStores: 2 },
    features: ["Everything in Starter", "Warehouse operations", "Delivery management", "Accounts receivable", "Advanced reporting", "Priority support"],
    highlighted: true
  },
  {
    id: "enterprise",
    name: "Enterprise",
    description: "For multi-warehouse operations and large teams",
    limits: { products: null, users: null, b2bCustomers: null, warehouses: null, shopifyStores: null },
    features: ["Everything in Growth", "Unlimited products & users", "Multi-warehouse support", "Custom integrations", "API access & webhooks", "Dedicated support", "Custom onboarding"]
  }
];
const PRICING = {
  title: "Transparent Pricing for Distributors",
  text: "Start small and upgrade as your operations grow. No long-term contracts required.",
  monthly: "Monthly",
  annual: "Annually (Save 20%)",
  contact: "Contact us for pricing",
  popular: "MOST POPULAR",
  cta: "Book a Demo",
  comparisonTitle: "Full Feature Comparison",
  featureCol: "Feature",
  limitsHeading: "Limits",
  featuresHeading: "Features",
  limitRows: [
    { label: "Products", key: "products" },
    { label: "Users", key: "users" },
    { label: "B2B Customers", key: "b2bCustomers" },
    { label: "Warehouses", key: "warehouses" },
    { label: "Shopify Stores", key: "shopifyStores" }
  ],
  featureRows: [
    { label: "Batch Tracking", starter: true, growth: true, enterprise: true },
    { label: "Expiry Planner", starter: true, growth: true, enterprise: true },
    { label: "Warehouse Operations", starter: false, growth: true, enterprise: true },
    { label: "Delivery Management", starter: false, growth: true, enterprise: true },
    { label: "Accounts Receivable", starter: false, growth: true, enterprise: true },
    { label: "Advanced Reporting", starter: false, growth: true, enterprise: true },
    { label: "API & Webhooks", starter: false, growth: false, enterprise: true },
    { label: "Custom Integrations", starter: false, growth: false, enterprise: true },
    { label: "Email Support", starter: true, growth: true, enterprise: true },
    { label: "Priority Support", starter: false, growth: true, enterprise: true },
    { label: "Dedicated Support", starter: false, growth: false, enterprise: true }
  ],
  unlimited: "Unlimited",
  faqTitle: "Frequently Asked Questions",
  faq: [
    { q: "Is there a free trial?", a: "Yes. You can start a free trial with full access to all features. No credit card required to get started." },
    { q: "Do I need to sign a long-term contract?", a: "No. Our plans are month-to-month by default. You can cancel anytime. Annual plans are available at a 20% discount if you prefer to pay upfront." },
    { q: "Can you help migrate my existing data?", a: "Yes. Our onboarding team can help import your existing products, customers, and inventory data from spreadsheets or your current system at no extra charge on Growth and Enterprise plans." },
    { q: "What kind of support is included?", a: "All plans include email support. Growth plans include priority support with faster response times. Enterprise plans include a dedicated success manager and custom onboarding." },
    { q: "What happens if I exceed my product limit?", a: "We'll notify you when you're approaching your limit. Your system will continue to work normally, and we'll help you upgrade to the appropriate tier." },
    { q: "Can I change plans as my business grows?", a: "Yes. You can upgrade or downgrade your plan at any time. Changes take effect at the start of your next billing cycle." }
  ]
};
const PRODUCT = {
  titleLead: "A Complete Operating Platform ",
  titleTail: "for Modern Distributors",
  text: "Nine connected modules that cover every workflow from supplier to customer — built for how distribution businesses actually run.",
  imageAlt: "Illustration of warehouse receiving, stocked shelves, and goods ready for delivery",
  modules: [
    {
      id: "inventory",
      icon: "inventory",
      label: "Inventory",
      title: "Always know what you have — and where.",
      problem: "Phantom stock and manual stock counts cause fulfillment failures and lost revenue.",
      points: ["Real-time stock levels across all warehouses", "Multi-location inventory with bin and shelf tracking", "Cost of goods tracking (FIFO / weighted average)", "Low-stock alerts and automated reorder triggers", "Inventory adjustment logs with reason codes"],
      outcome: "Accurate stock data across every location — without the manual reconciliation."
    },
    {
      id: "purchasing",
      icon: "purchasing",
      label: "Purchasing",
      title: "Buy the right products at the right time.",
      problem: "Manual purchase orders sent over email lead to delays, pricing errors, and over- or under-stocking.",
      points: ["Purchase order creation with multi-line items", "Supplier catalog and preferred vendor management", "Landed cost tracking (freight, duties, handling)", "Automatic reorder point monitoring", "PO status tracking from approval to receipt"],
      outcome: "Streamlined procurement with full visibility from order to warehouse shelf."
    },
    {
      id: "sales",
      icon: "sales",
      label: "Wholesale Sales",
      title: "Process B2B orders faster than ever.",
      problem: "Managing custom pricing tiers, credit limits, and wholesale order entry in spreadsheets is error-prone and slow.",
      points: ["Customer-specific price lists and volume tiers", "Quick order entry with product search and availability", "Sales order approval and credit limit checks", "Backorder and partial fulfillment handling", "Sales history and repeat order shortcuts"],
      outcome: "Custom pricing, fast entry, and built-in credit controls for every B2B customer."
    },
    {
      id: "warehouse",
      icon: "warehouse",
      label: "Warehouse Operations",
      title: "A digital warehouse team that never misses a pick.",
      problem: "Paper-based pick lists and manual receiving create picking errors and slow turnaround times.",
      points: ["Digital pick lists assigned to warehouse staff", "Barcode scan-to-confirm for receiving and picking", "FEFO batch selection for expiry-sensitive products", "Packing verification with weight and unit checks", "Discrepancy flagging with resolution workflows"],
      outcome: "Faster, more accurate warehouse operations with a full audit trail on every movement."
    },
    {
      id: "delivery",
      icon: "delivery",
      label: "Delivery Management",
      title: "Every delivery confirmed and accounted for.",
      problem: "Coordinating delivery runs, confirming drops, and handling returns is chaotic without a central system.",
      points: ["Delivery run creation with route grouping", "Driver assignment and mobile delivery confirmation", "Proof of delivery capture (signature or photo)", "Return and refused-delivery handling", "Delivery performance reporting by driver and route"],
      outcome: "Full delivery visibility from dispatch to proof of delivery — in real time."
    },
    {
      id: "finance",
      icon: "finance",
      label: "Accounts Receivable",
      title: "Get paid on time, every time.",
      problem: "Outstanding invoices pile up when there's no visibility into what's been paid, disputed, or overdue.",
      points: ["Automatic invoice generation on order fulfillment", "Aging reports by customer and invoice", "Payment recording with partial payment support", "Statement generation for customer accounts", "Overdue alerts and collection follow-up tracking"],
      outcome: "A clear view of every outstanding balance so your team can follow up with confidence."
    },
    {
      id: "reporting",
      icon: "reporting",
      label: "Reporting",
      title: "Understand your business at a glance.",
      problem: "Without consolidated reporting, decisions are based on gut feel rather than reliable data.",
      points: ["Sales performance by product, customer, and period", "Inventory aging and slow-mover analysis", "Gross margin reporting by product and order", "Delivery and warehouse performance metrics", "Accounts receivable aging and collection summaries"],
      outcome: "Real-time reporting across all operations — no more spreadsheet consolidation at month end."
    },
    {
      id: "integrations",
      icon: "integrations",
      label: "Integrations",
      title: "Connect the tools your business already uses.",
      problem: "Disconnected systems force manual data re-entry, creating delays and errors across every team.",
      points: ["Shopify storefront inventory synchronization", "Email notifications for orders, invoices, and deliveries", "Barcode scanner support for warehouse operations", "REST API for custom integration needs", "Webhook events for order and inventory changes"],
      outcome: "Available now: Shopify and email. More integrations launching throughout the year."
    },
    {
      id: "security",
      icon: "security",
      label: "Security",
      title: "Your business data, protected.",
      problem: "Growing distribution businesses need enterprise-grade security without the enterprise IT team.",
      points: ["Role-based access control for every team member", "Full audit log of all changes to inventory and orders", "Data encryption at rest and in transit", "Automatic daily backups with point-in-time recovery", "SOC-2-aligned data handling practices"],
      outcome: "Your operational data is secure, auditable, and recoverable — no IT team required."
    }
  ]
};
const SOLUTIONS = {
  title: "Solutions for Every Operations Team",
  text: "Built to support the unique workflows of different distribution businesses.",
  imageAlt: "Illustration of inventory visibility across multiple warehouse locations",
  learnMore: "Learn More",
  items: [
    { title: "Small Distributors", text: "Move off spreadsheets to a centralized platform.", to: "/solutions" },
    { title: "Food and Grocery Distributors", text: "Batch tracking, expiry management, and FEFO picking.", to: "/solutions/food-distributors" },
    { title: "Importers and Wholesalers", text: "Container tracking and landed cost calculation.", to: "/solutions" },
    { title: "Multi-Warehouse Businesses", text: "Transfer inventory seamlessly between locations.", to: "/solutions" },
    { title: "Shopify Distributors", text: "Sync your B2B warehouse with your online B2C store.", to: "/solutions" },
    { title: "B2B Sales Teams", text: "Quick order entry and custom pricing for reps on the road.", to: "/solutions" },
    { title: "Warehouse Teams", text: "Digital pick lists and receiving workflows.", to: "/solutions" },
    { title: "Delivery Operations", text: "Route planning and electronic proof of delivery.", to: "/solutions" }
  ]
};
const FOOD = {
  title: "Inventory and Distribution Software Built for Food Wholesalers",
  text: "Manage expiry dates, track lots, and ensure compliance without the overhead of enterprise ERPs.",
  imageAlt: "Illustration of food products organized by batch and expiration date",
  itemText: "Built-in capability designed specifically for the rigorous demands of food distribution operations.",
  items: [
    "Batch and lot tracking",
    "Expiry management",
    "FEFO picking",
    "Supplier and import tracking",
    "Wholesale pricing",
    "Store delivery",
    "Product recall support",
    "Inventory aging",
    "Damaged and expired-stock tracking",
    "Expiry planner"
  ]
};
const FEATURES = {
  title: "Everything You Need to Run Distribution",
  text: "Eight interconnected modules — built specifically for wholesale and distribution operations.",
  ctaTitle: "Ready to See It in Action?",
  ctaText: "Book a live demo and we'll walk you through the modules relevant to your operations.",
  ctaDemo: "Book a Demo",
  ctaPricing: "View Pricing",
  modules: [
    {
      id: "inventory",
      alias: [],
      icon: "inventory",
      label: "Inventory",
      title: "Inventory Management",
      tagline: "Real-time stock visibility across every warehouse, always accurate.",
      img: "inventory",
      imgAlt: "Multi-warehouse inventory dashboard",
      items: [
        { t: "Multi-Warehouse Stock Tracking", d: "See stock levels across all your warehouses in one unified view. Drill into any location for bin-level detail." },
        { t: "Automatic Stock Updates", d: "Every purchase receipt, sales shipment, transfer, and adjustment immediately updates stock — no manual reconciliation." },
        { t: "Low-Stock Alerts and Reorder Points", d: "Set minimum quantities per product per warehouse. Get notified before you run out, not after." },
        { t: "Product Variants and Units of Measure", d: "Handle cases, pallets, kg, and individual units with automatic UOM conversions at every touchpoint." }
      ]
    },
    {
      id: "batch-and-expiry",
      alias: ["batch"],
      icon: "batch",
      label: "Batch and Expiry",
      title: "Batch and Expiry Tracking",
      tagline: "Full traceability from supplier to shelf — required for food, beverage, and pharma.",
      img: "batch-expiry",
      imgAlt: "Batch and expiry tracking illustration",
      items: [
        { t: "Lot and Batch Recording", d: "Capture batch numbers and lot codes at the point of receiving. Link them forward through every pick, pack, and delivery." },
        { t: "FEFO Picking Enforcement", d: "DistroFusion automatically suggests First-Expired-First-Out picks, reducing spoilage and recall risk." },
        { t: "Expiry Date Alerts", d: "Get early warnings for approaching expiry so you can prioritize those batches for sale or write-off." },
        { t: "Full Batch Trace Report", d: "Instantly see every customer who received a specific batch — critical for recalls and compliance audits." }
      ]
    },
    {
      id: "purchasing",
      alias: [],
      icon: "purchasing",
      label: "Purchasing",
      title: "Purchasing and Suppliers",
      tagline: "Smart purchasing that keeps shelves stocked without over-buying.",
      img: "purchasing",
      imgAlt: "Purchasing and supplier management illustration",
      items: [
        { t: "Supplier Catalogs and Price Lists", d: "Maintain per-supplier product catalogs with cost prices, minimum order quantities, and lead times." },
        { t: "Purchase Order Creation", d: "Create POs manually or from auto-generated reorder suggestions. Send directly to suppliers by email." },
        { t: "Digital Receiving and Variance Tracking", d: "Receive goods against POs digitally. Track shortages, overages, and damaged goods per line item." },
        { t: "Landed Cost Allocation", d: "Add freight, duty, and handling costs to POs. DistroFusion distributes them across received items for accurate COGS." }
      ]
    },
    {
      id: "sales",
      alias: [],
      icon: "sales",
      label: "Wholesale Sales",
      title: "Wholesale Sales",
      tagline: "Flexible pricing, fast order entry, and a seamless customer experience.",
      img: "wholesale-sales",
      imgAlt: "Wholesale sales and order management illustration",
      items: [
        { t: "Customer-Specific Price Tiers", d: "Assign price lists per customer or customer group. Reps always see the right price — no manual lookups." },
        { t: "Quick Order Entry", d: "Enter large orders fast with product search, barcode scanning, and standing order templates." },
        { t: "Sales Order to Invoice Workflow", d: "Orders flow through picking, dispatch, and delivery — automatically generating invoices on confirmation." },
        { t: "B2C Shopify Integration", d: "Sync your Shopify storefront inventory in real time. B2C orders import automatically for warehouse fulfillment." }
      ]
    },
    {
      id: "warehouse",
      alias: [],
      icon: "warehouse",
      label: "Warehouse",
      title: "Warehouse Operations",
      tagline: "Digital warehouse workflows that replace paper and reduce errors.",
      img: "warehouse",
      imgAlt: "Warehouse picking and packing operations illustration",
      items: [
        { t: "Bin and Location Management", d: "Assign products to specific bins, aisles, and zones. Staff always know where to find and put away stock." },
        { t: "Guided Pick Lists", d: "Generate optimized pick lists by zone or batch. Warehouse staff work through tasks on mobile with clear instructions." },
        { t: "Packing and Dispatch", d: "Record packed cartons, box weights, and tracking numbers at the packing station before goods leave." },
        { t: "Stock Transfers Between Warehouses", d: "Create transfer orders to move stock between locations. Both warehouses see the in-transit quantity in real time." }
      ]
    },
    {
      id: "delivery",
      alias: [],
      icon: "delivery",
      label: "Delivery",
      title: "Delivery Management",
      tagline: "Plan runs, optimize routes, and capture proof of delivery in the field.",
      img: "delivery",
      imgAlt: "Delivery route management illustration",
      items: [
        { t: "Delivery Run Planning", d: "Group orders into delivery runs by area, driver, or vehicle. Drag-and-drop stop ordering with mileage estimates." },
        { t: "Driver Mobile App", d: "Drivers see their run on mobile — stop-by-stop directions, delivery notes, and customer contact details." },
        { t: "Proof of Delivery Capture", d: "Drivers capture signatures, photos, and notes at delivery. Records link automatically to the sales order." },
        { t: "Failed Delivery and Returns Workflow", d: "Log undelivered items with reasons. Trigger restocking or re-delivery without manual data re-entry." }
      ]
    },
    {
      id: "finance",
      alias: [],
      icon: "finance",
      label: "Finance",
      title: "Accounts Receivable",
      tagline: "Invoice faster, collect sooner, and know exactly what you're owed.",
      img: "finance",
      imgAlt: "Accounts receivable and invoicing illustration",
      items: [
        { t: "Automatic Invoice Generation", d: "Invoices generate from confirmed deliveries — pre-populated with items, quantities, and customer pricing." },
        { t: "Aging Reports", d: "See current, 30-day, 60-day, and 90+ day balances per customer. Prioritize collection with a single report." },
        { t: "Payment Recording", d: "Record cash, cheque, bank transfer, and partial payments against invoices. Outstanding balances update instantly." },
        { t: "Credit Limits and Account Holds", d: "Set credit limits per customer. DistroFusion warns your team before accepting new orders from overdue accounts." }
      ]
    },
    {
      id: "reporting",
      alias: [],
      icon: "reporting",
      label: "Reporting",
      title: "Business Analytics",
      tagline: "The numbers you need to run a tighter, more profitable distribution business.",
      img: "reporting",
      imgAlt: "Business analytics and reporting dashboard illustration",
      items: [
        { t: "Sales Performance Reports", d: "Track revenue, order volume, and average order value by customer, product, rep, or period." },
        { t: "Margin and Profitability Analysis", d: "See gross margin by product and customer. Identify which SKUs and accounts drive real profitability." },
        { t: "Inventory Valuation", d: "Snapshot inventory value at any point in time using FIFO or weighted-average cost methods." },
        { t: "Operational Dashboards", d: "Monitor open orders, pending deliveries, warehouse tasks, and outstanding invoices from a single management view." }
      ]
    }
  ]
};
const ABOUT = {
  title: "Built by people who understand distribution",
  imageAlt: "Warehouse team member scanning and preparing products for distribution",
  intro: "DistroFusion was created to solve real operational problems faced by small and mid-sized distributors using spreadsheets and disconnected systems.",
  sections: [
    { id: "mission", title: "Our Mission", text: "To democratize powerful operational software. We believe that independent distributors shouldn't need a massive IT budget to have accurate inventory, seamless order processing, and clear business visibility." },
    { id: "philosophy", title: "Product Philosophy", text: "Software should adapt to operations, not the other way around. We build tools that make it easier for warehouse teams to pick accurately, sales teams to sell confidently, and owners to sleep soundly knowing their business is running smoothly." },
    { id: "security", title: "Security & Reliability", text: "Your data is the lifeblood of your business. We employ modern security practices, regular automated backups, and robust cloud infrastructure to ensure DistroFusion is always online when your warehouse doors open." }
  ]
};
const CONTACT_PAGE = {
  title: "Contact Our Team",
  text: "We're here to answer any questions about DistroFusion.",
  fields: { name: "Full Name", email: "Email Address", phone: "Phone Number", company: "Company Name", inquiry: "Inquiry Type", message: "Message" },
  placeholders: { name: "Jane Doe", email: "jane@company.com", phone: "(555) 123-4567", company: "Acme Distribution", inquiry: "Select a topic", message: "How can we help?" },
  inquiryOptions: [
    { value: "sales", label: "Sales" },
    { value: "support", label: "Product Support" },
    { value: "partnership", label: "Partnership" },
    { value: "general", label: "General" }
  ],
  submit: "Send Message",
  sending: "Sending...",
  successTitle: "Message Sent Successfully!",
  successText: "Thank you for reaching out. A member of our team will get back to you shortly.",
  another: "Send another message",
  errorTitle: "Error submitting form",
  errorText: "Please try again later or email us directly.",
  errors: {
    name: "Name is required",
    email: "Invalid email address",
    phone: "Phone is required",
    company: "Company is required",
    inquiryType: "Please select an inquiry type",
    message: "Please provide more details in your message"
  }
};
const DEMO_PAGE = {
  title: "See DistroFusion in Action",
  text: "Book a personalized tour with one of our distribution experts — usually within 48 hours.",
  expectTitle: "What to expect",
  expectText: "A 30-minute live walkthrough with a distribution expert — no pressure, no sales pitch. Just a look at how the platform works for your business.",
  bullets: [
    "Get a personalized walkthrough tailored to your business",
    "See how other distributors are saving hours every week",
    "Understand how DistroFusion fits your warehouse operations"
  ],
  directTitle: "Contact us directly",
  formTitle: "Request a Demo",
  optionalTitle: "Tell us a bit more (optional — helps us prepare)",
  labels: {
    firstName: "First Name",
    lastName: "Last Name",
    email: "Work Email",
    phone: "Phone Number",
    companyName: "Company Name",
    businessType: "Business Type",
    employees: "Team Size",
    currentSoftware: "Current Software",
    preferredDate: "Preferred Date",
    mainChallenge: "Main challenge you're trying to solve"
  },
  placeholders: {
    firstName: "Jane",
    lastName: "Smith",
    email: "jane@company.com",
    phone: "+1 (555) 000-0000",
    companyName: "Acme Distribution Co.",
    businessType: "Select…",
    employees: "Employees",
    currentSoftware: "Excel, QuickBooks, etc.",
    mainChallenge: "e.g. tracking inventory across multiple warehouses, managing wholesale invoices…"
  },
  businessTypes: ["Food Distributor", "Importer", "General Wholesale", "Other"],
  teamSizes: ["1–5", "6–20", "21–50", "51+"],
  teamSizeValues: ["1-5", "6-20", "21-50", "51+"],
  submit: "Request My Demo →",
  sending: "Sending…",
  privacyNote: "No spam. We'll only contact you about your demo request.",
  successTitle: "You're on the list!",
  successText: "Thanks for your interest in DistroFusion. A member of our team will contact you within 1–2 business days to schedule your demo.",
  back: "← Back to home",
  alreadyTitle: "Already Submitted",
  alreadyText: "You already sent a demo request this session. Our team will reach out shortly to confirm your time.",
  alreadyContact: "Need to reach us directly?",
  alreadyLink: "Contact us here.",
  errorTitle: "Submission failed",
  errorFallback: "Please try again.",
  errors: { required: "Required", email: "Invalid email" }
};
const TRIAL_PAGE = {
  title: "Start Free Trial",
  redirecting: "Redirecting to registration..."
};
const LEGAL = {
  updated: "Last Updated: October 2023",
  disclaimer: "Disclaimer: This is a template. Please consult legal counsel before publishing.",
  privacy: {
    title: "Privacy Policy",
    sections: [
      { h: "1. Introduction", p: "Welcome to DistroFusion. We respect your privacy and are committed to protecting your personal data." },
      { h: "2. Information We Collect", p: "We may collect and process data including contact information, business details, and usage metrics." },
      { h: "3. How We Use Information", p: "Your data is used to provide, maintain, and improve our services." },
      { h: "4. Data Sharing", p: "We do not sell your personal data to third parties." },
      { h: "5. Data Retention", p: "We retain personal information only for as long as necessary to fulfill the purposes we collected it for." },
      { h: "6. Your Rights", p: "You have the right to access, correct, or delete your personal data." },
      { h: "7. Security", p: "We have put in place appropriate security measures to prevent your personal data from being accidentally lost, used, or accessed in an unauthorized way." },
      { h: "8. Contact", p: "For privacy inquiries, please contact us via the contact form on our website." }
    ]
  },
  terms: {
    title: "Terms of Service",
    sections: [
      { h: "1. Acceptance of Terms", p: "By accessing or using DistroFusion, you agree to be bound by these Terms of Service." },
      { h: "2. Description of Service", p: "DistroFusion provides business-to-business distribution management software." },
      { h: "3. User Accounts", p: "You are responsible for maintaining the confidentiality of your account credentials." },
      { h: "4. Acceptable Use", p: "You agree not to misuse the platform or help anyone else do so." },
      { h: "5. Payment Terms", p: "Fees are billed in advance. There are no refunds for partial months of service." },
      { h: "6. Termination", p: "You may terminate your account at any time. We reserve the right to suspend or terminate your access for violations of these terms." },
      { h: "7. Limitation of Liability", p: 'DistroFusion is provided "as is". We are not liable for any consequential damages arising from your use of the service.' },
      { h: "8. Governing Law", p: "These terms shall be governed by the laws of the applicable jurisdiction without regard to its conflict of law provisions." }
    ]
  }
};
const NOT_FOUND = {
  title: "404 Page Not Found",
  text: "The page you're looking for doesn't exist or may have moved.",
  home: "Back to home",
  suggestionsTitle: "Try one of these pages"
};
class ApiError extends Error {
  constructor(message, network = false) {
    super(message);
    this.network = network;
  }
}
async function post(url, body) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 2e4);
  let res;
  try {
    res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
      signal: ctrl.signal
    });
  } catch {
    throw new ApiError("network", true);
  } finally {
    clearTimeout(timer);
  }
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new ApiError(data.error || "Failed to submit");
  }
}
const submitContact = (data) => post("/api/public/contact", data);
const submitDemoRequest = (data) => post("/api/public/demo-request", data);
async function fetchPlans() {
  try {
    const r = await fetch("/api/public/plans");
    if (!r.ok) return null;
    const data = await r.json();
    return Array.isArray(data) && data.length === 3 ? data : null;
  } catch {
    return null;
  }
}
const useIsoLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;
function usePlans() {
  const [plans, setPlans] = useState(PLANS_FALLBACK);
  useEffect(() => {
    let alive = true;
    fetchPlans().then((p) => alive && p && setPlans(p));
    return () => {
      alive = false;
    };
  }, []);
  return plans;
}
function useReveal(delay = 0) {
  const ref = useRef(null);
  useIsoLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;
    const r = el.getBoundingClientRect();
    if (r.top < window.innerHeight * 0.92 && r.bottom > 0) return;
    el.style.setProperty("--d", `${delay}ms`);
    el.classList.add("reveal-pending");
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            el.classList.add("reveal-in");
            io.disconnect();
            const settle = () => {
              el.classList.remove("reveal-pending", "reveal-in");
              el.removeEventListener("animationend", onEnd);
            };
            const onEnd = (ev) => {
              if (ev.target === el && ev.animationName === "reveal") settle();
            };
            el.addEventListener("animationend", onEnd);
            window.setTimeout(settle, 2e3);
          }
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [delay]);
  return ref;
}
function useScrollSpy(ids) {
  const [active, setActive] = useState(ids[0]);
  useEffect(() => {
    const els = ids.map((id2) => document.getElementById(id2)).filter(Boolean);
    if (!els.length || !("IntersectionObserver" in window)) return;
    const io = new IntersectionObserver(
      (entries) => {
        const vis = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (vis[0]) setActive(vis[0].target.id);
      },
      { rootMargin: "-35% 0px -55% 0px" }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [ids]);
  return active;
}
const MODULE_ICONS = {
  inventory: Boxes,
  batch: CalendarClock,
  sales: Store,
  purchasing: PackageSearch,
  warehouse: Warehouse,
  delivery: Truck,
  finance: ReceiptText,
  reporting: ChartNoAxesCombined,
  integrations: Plug,
  security: ShieldCheck
};
const INTEGRATION_ICONS = {
  shopify: ShoppingBag,
  email: Mail,
  stripe: CreditCard,
  quickbooks: BookOpenCheck,
  sms: MessageSquare,
  whatsapp: MessageCircle,
  barcode: ScanBarcode,
  api: CodeXml
};
function ModuleIcon({ name, size = 20 }) {
  const I = MODULE_ICONS[name];
  return /* @__PURE__ */ jsx(I, { size, strokeWidth: 1.75, "aria-hidden": "true" });
}
const CheckIcon = ({ size = 16 }) => /* @__PURE__ */ jsx(Check, { size, strokeWidth: 2.5, "aria-hidden": "true" });
const DashIcon = ({ size = 14 }) => /* @__PURE__ */ jsx(Minus, { size, strokeWidth: 2, "aria-hidden": "true" });
function AppLink({ to, children, className, onClick, ...rest }) {
  if (/^(https?:|mailto:|tel:)/.test(to)) {
    const external = to.startsWith("http");
    return /* @__PURE__ */ jsx("a", { href: to, className, onClick, ...external ? { target: "_blank", rel: "noopener noreferrer" } : {}, ...rest, children });
  }
  return /* @__PURE__ */ jsx(Link, { to, className, onClick, ...rest, children });
}
function Button({ children, to, variant = "primary", size = "md", arrow, block, className = "", onClick, type = "button", disabled, loading }) {
  const cls = `btn btn-${variant} btn-${size}${block ? " btn-block" : ""}${loading ? " is-loading" : ""} ${className}`;
  const inner = /* @__PURE__ */ jsxs(Fragment, { children: [
    loading && /* @__PURE__ */ jsx("span", { className: "spinner", "aria-hidden": "true" }),
    /* @__PURE__ */ jsx("span", { className: "btn-label", children }),
    arrow && /* @__PURE__ */ jsx(ArrowRight, { className: "btn-arrow", size: size === "lg" ? 18 : 16, strokeWidth: 2, "aria-hidden": "true" })
  ] });
  if (to) return /* @__PURE__ */ jsx(AppLink, { to, className: cls, onClick, children: inner });
  return /* @__PURE__ */ jsx("button", { type, className: cls, onClick, disabled: disabled || loading, "aria-busy": loading || void 0, children: inner });
}
function Reveal({ as = "div", delay = 0, className = "", children, style, id: id2 }) {
  const ref = useReveal(delay);
  return createElement(as, { ref, className: `reveal ${className}`, style, id: id2 }, children);
}
function Tilt({ children, max = 5, className = "" }) {
  const reduce = useReducedMotion();
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const rotateX = useSpring(useTransform(y, [-0.5, 0.5], [max, -max]), { stiffness: 140, damping: 18 });
  const rotateY = useSpring(useTransform(x, [-0.5, 0.5], [-max, max]), { stiffness: 140, damping: 18 });
  const ref = useRef(null);
  const move = (e) => {
    if (reduce || e.pointerType !== "mouse" || !ref.current) return;
    const r = ref.current.getBoundingClientRect();
    x.set((e.clientX - r.left) / r.width - 0.5);
    y.set((e.clientY - r.top) / r.height - 0.5);
  };
  const leave = () => {
    x.set(0);
    y.set(0);
  };
  return /* @__PURE__ */ jsx("div", { className: `tilt-scene ${className}`, ref, onPointerMove: move, onPointerLeave: leave, children: /* @__PURE__ */ jsx(m.div, { className: "tilt-body", style: reduce ? void 0 : { rotateX, rotateY }, children }) });
}
function Parallax({ children, distance = 40, className = "" }) {
  const reduce = useReducedMotion();
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], [distance, -distance]);
  return /* @__PURE__ */ jsx(m.div, { ref, className, style: reduce ? void 0 : { y }, "aria-hidden": children ? void 0 : true, children });
}
function Ticker({ value }) {
  const ref = useRef(null);
  useIsoLayoutEffect(() => {
    const el = ref.current;
    const target = Number(value.replace(/,/g, ""));
    if (!el || !Number.isFinite(target) || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let raf = 0;
    let timer = 0;
    el.textContent = "0";
    const wait = document.documentElement.classList.contains("loaded") ? 150 : 700;
    timer = window.setTimeout(() => {
      const t0 = performance.now();
      const tick = (t) => {
        const p = Math.min(1, (t - t0) / 1500);
        const eased = 1 - Math.pow(1 - p, 3);
        el.textContent = p < 1 ? Math.round(target * eased).toLocaleString("en-US") : value;
        if (p < 1) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    }, wait);
    return () => {
      window.clearTimeout(timer);
      cancelAnimationFrame(raf);
      el.textContent = value;
    };
  }, [value]);
  return /* @__PURE__ */ jsx("strong", { ref, children: value });
}
function SplitWords({ text, accent = false, start = 0 }) {
  const words = text.trim().split(/\s+/);
  return /* @__PURE__ */ jsxs(Fragment, { children: [
    words.map((w, i2) => /* @__PURE__ */ jsxs("span", { children: [
      /* @__PURE__ */ jsx("span", { className: `w ${accent ? "accent-text" : ""}`, style: { "--w": start + i2 }, children: w }),
      i2 < words.length - 1 ? " " : ""
    ] }, i2)),
    " "
  ] });
}
const DIMS = { "built-around-real-operations": [1280, 698] };
function Picture({ name, alt, className = "", priority = false, sizes = "(min-width: 1024px) 560px, 92vw" }) {
  const [w, h] = DIMS[name] ?? [1280, 896];
  return /* @__PURE__ */ jsx(
    "img",
    {
      className,
      src: `/images/${name}-1280.webp`,
      srcSet: `/images/${name}-640.webp 640w, /images/${name}-1280.webp 1280w`,
      sizes,
      width: w,
      height: h,
      alt,
      loading: priority ? "eager" : "lazy",
      decoding: "async",
      ...priority ? { fetchpriority: "high" } : {}
    }
  );
}
function SectionHead({ title, text, align = "center", dark = false, as: Tag = "h2", className = "" }) {
  return /* @__PURE__ */ jsxs(Reveal, { className: `section-head ${align === "left" ? "is-left" : ""} ${dark ? "is-dark" : ""} ${className}`, children: [
    /* @__PURE__ */ jsx(Tag, { children: title }),
    text && /* @__PURE__ */ jsx("p", { children: text })
  ] });
}
function WaveField({ className = "" }) {
  return /* @__PURE__ */ jsxs("svg", { className: `wave-field ${className}`, viewBox: "0 0 1440 520", preserveAspectRatio: "none", "aria-hidden": "true", focusable: "false", children: [
    /* @__PURE__ */ jsxs("defs", { children: [
      /* @__PURE__ */ jsxs("linearGradient", { id: "wf-a", x1: "0", x2: "1", y1: "0", y2: "1", children: [
        /* @__PURE__ */ jsx("stop", { offset: "0", stopColor: "#2563EB", stopOpacity: ".55" }),
        /* @__PURE__ */ jsx("stop", { offset: "1", stopColor: "#1D4ED8", stopOpacity: ".1" })
      ] }),
      /* @__PURE__ */ jsxs("linearGradient", { id: "wf-b", x1: "0", x2: "1", y1: "1", y2: "0", children: [
        /* @__PURE__ */ jsx("stop", { offset: "0", stopColor: "#3B82F6", stopOpacity: ".35" }),
        /* @__PURE__ */ jsx("stop", { offset: "1", stopColor: "#2563EB", stopOpacity: "0" })
      ] })
    ] }),
    /* @__PURE__ */ jsx("path", { d: "M0 330 C 220 250 380 410 640 340 S 1080 220 1440 320 V520 H0Z", fill: "url(#wf-a)" }),
    /* @__PURE__ */ jsx("path", { d: "M0 400 C 260 330 420 470 700 410 S 1120 310 1440 390 V520 H0Z", fill: "url(#wf-b)" }),
    /* @__PURE__ */ jsx("path", { d: "M0 455 C 300 410 520 505 820 460 S 1220 410 1440 450 V520 H0Z", fill: "#0B1220", fillOpacity: ".55" })
  ] });
}
function WaveDivider({ color: color2, flip = false, tint = "#2563EB", deep = "#1E3A8A" }) {
  return /* @__PURE__ */ jsx("div", { className: `wave-divider ${flip ? "is-flip" : ""}`, style: { color: color2 }, "aria-hidden": "true", children: /* @__PURE__ */ jsxs("svg", { viewBox: "0 0 1440 90", preserveAspectRatio: "none", focusable: "false", children: [
    /* @__PURE__ */ jsx("path", { d: "M0 52 C 240 8 480 96 760 54 S 1220 6 1440 44 V90 H0Z", fill: tint, fillOpacity: ".28" }),
    /* @__PURE__ */ jsx("path", { d: "M0 66 C 280 28 520 100 800 68 S 1200 30 1440 62 V90 H0Z", fill: deep, fillOpacity: ".55" }),
    /* @__PURE__ */ jsx("path", { d: "M0 78 C 300 56 560 94 840 78 S 1220 58 1440 76 V90 H0Z", fill: "currentColor" })
  ] }) });
}
function Marquee({ items }) {
  const row = (k) => /* @__PURE__ */ jsx("ul", { className: "marquee-row", children: items.map((t) => /* @__PURE__ */ jsxs("li", { children: [
    /* @__PURE__ */ jsx("span", { className: "marquee-dot" }),
    t
  ] }, t + k)) }, k);
  return /* @__PURE__ */ jsx("div", { className: "marquee", "aria-hidden": "true", children: /* @__PURE__ */ jsxs("div", { className: "marquee-track", children: [
    row("a"),
    row("b")
  ] }) });
}
const BLOB_A = "M421 77C486 124 520 221 481 300C442 379 330 436 238 424C146 412 74 331 78 243C82 155 162 59 252 38C318 23 356 30 421 77Z";
const BLOB_B = "M437 108C492 171 489 267 437 337C385 407 285 451 202 417C119 383 52 271 85 189C118 107 220 53 305 52C390 51 382 45 437 108Z";
function MorphBlob({ className = "" }) {
  const [animate, setAnimate] = useState(false);
  useEffect(() => {
    setAnimate(!window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  }, []);
  return /* @__PURE__ */ jsxs("svg", { className: `morph-blob ${className}`, viewBox: "0 0 520 480", "aria-hidden": "true", focusable: "false", children: [
    /* @__PURE__ */ jsx("defs", { children: /* @__PURE__ */ jsxs("linearGradient", { id: "mb-g", x1: "0", y1: "0", x2: "1", y2: "1", children: [
      /* @__PURE__ */ jsx("stop", { offset: "0", stopColor: "#3B82F6", stopOpacity: ".38" }),
      /* @__PURE__ */ jsx("stop", { offset: "1", stopColor: "#FF3C00", stopOpacity: ".16" })
    ] }) }),
    /* @__PURE__ */ jsx("path", { d: BLOB_A, fill: "url(#mb-g)", children: animate && /* @__PURE__ */ jsx("animate", { attributeName: "d", dur: "14s", repeatCount: "indefinite", values: `${BLOB_A};${BLOB_B};${BLOB_A}`, calcMode: "spline", keySplines: ".4 0 .6 1;.4 0 .6 1" }) })
  ] });
}
function ClipReveal({ children, className = "" }) {
  const reduce = useReducedMotion();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 95%", "start 45%"] });
  const clipPath = useTransform(scrollYProgress, [0, 1], ["inset(7% 6% 7% 6% round 30px)", "inset(0% 0% 0% 0% round 24px)"]);
  return /* @__PURE__ */ jsx(m.div, { ref, className, style: reduce || !mounted ? void 0 : { clipPath }, children });
}
function IntegrationBeam({ items }) {
  const H = 330;
  const left = items.slice(0, 4);
  const right = items.slice(4);
  const ys = [45, 125, 205, 285];
  const node = (it, x, y, side) => {
    const hubX = side === "l" ? 336 : 464;
    const c1 = side === "l" ? x + 120 : x - 120;
    const d = `M${side === "l" ? x + 100 : x - 100} ${y} C ${c1 + (side === "l" ? 30 : -30)} ${y}, ${hubX + (side === "l" ? -80 : 80)} 165, ${hubX} 165`;
    return /* @__PURE__ */ jsxs("g", { children: [
      /* @__PURE__ */ jsx("path", { d, className: it.available ? "beam-line is-base" : "beam-line", fill: "none" }),
      it.available && /* @__PURE__ */ jsx("path", { d, className: "beam-line is-live", fill: "none", pathLength: 400 }),
      /* @__PURE__ */ jsxs("g", { transform: `translate(${x - 100} ${y - 22})`, className: it.available ? "beam-node is-live" : "beam-node", children: [
        /* @__PURE__ */ jsx("rect", { width: "200", height: "44", rx: "22" }),
        /* @__PURE__ */ jsx("circle", { cx: "24", cy: "22", r: "5" }),
        /* @__PURE__ */ jsx("text", { x: "42", y: "28", children: it.title })
      ] })
    ] }, it.title);
  };
  return /* @__PURE__ */ jsx("div", { className: "beam", "aria-hidden": "true", children: /* @__PURE__ */ jsxs("svg", { viewBox: `0 0 800 ${H}`, focusable: "false", children: [
    /* @__PURE__ */ jsx("defs", { children: /* @__PURE__ */ jsxs("linearGradient", { id: "beam-g", gradientUnits: "userSpaceOnUse", x1: "0", y1: "0", x2: "800", y2: "0", children: [
      /* @__PURE__ */ jsx("stop", { offset: "0", stopColor: "#3B82F6", stopOpacity: "0" }),
      /* @__PURE__ */ jsx("stop", { offset: ".5", stopColor: "#3B82F6" }),
      /* @__PURE__ */ jsx("stop", { offset: "1", stopColor: "#FF3C00", stopOpacity: ".9" })
    ] }) }),
    left.map((it, n) => node(it, 122, ys[n], "l")),
    right.map((it, n) => node(it, 678, ys[n], "r")),
    /* @__PURE__ */ jsxs("g", { transform: "translate(400 165)", children: [
      /* @__PURE__ */ jsx("circle", { r: "62", className: "beam-hub-ring" }),
      /* @__PURE__ */ jsx("circle", { r: "46", className: "beam-hub" }),
      /* @__PURE__ */ jsxs("g", { transform: "translate(-20 -20) scale(1.67)", stroke: "#fff", strokeWidth: "2.2", strokeLinecap: "round", strokeLinejoin: "round", fill: "none", children: [
        /* @__PURE__ */ jsx("path", { d: "M12 22v-9" }),
        /* @__PURE__ */ jsx("path", { d: "M20 13v3.87a2.06 2.06 0 0 1-1.11 1.83l-6 3.08a1.93 1.93 0 0 1-1.78 0l-6-3.08A2.06 2.06 0 0 1 4 16.87V13" }),
        /* @__PURE__ */ jsx("path", { d: "M21 12.43a1.93 1.93 0 0 0 0-3.36L8.83 2.2a1.64 1.64 0 0 0-1.63 0L3 4.57a1.93 1.93 0 0 0 0 3.36l12.18 6.86a1.636 1.636 0 0 0 1.63 0z" })
      ] })
    ] })
  ] }) });
}
function TraceRail({ children, className = "" }) {
  const reduce = useReducedMotion();
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 70%", "end 60%"] });
  const scaleY = useSpring(scrollYProgress, { stiffness: 120, damping: 28 });
  return /* @__PURE__ */ jsxs("div", { ref, className: `trace ${className}`, children: [
    /* @__PURE__ */ jsx("span", { className: "trace-rail", "aria-hidden": "true", children: /* @__PURE__ */ jsx(m.span, { className: "trace-fill", style: reduce ? { scaleY: 1 } : { scaleY } }) }),
    children
  ] });
}
function CtaBand({ title = CTA.title, text = CTA.text, primary, secondary }) {
  const p = primary ?? { label: CTA.demo, to: "/book-demo" };
  const s = secondary ?? { label: CTA.trial, to: "/start-free-trial" };
  return /* @__PURE__ */ jsx("section", { className: "cta-band", "aria-labelledby": "cta-title", children: /* @__PURE__ */ jsx("div", { className: "container", children: /* @__PURE__ */ jsxs(Reveal, { className: "cta-panel", children: [
    /* @__PURE__ */ jsx(WaveField, {}),
    /* @__PURE__ */ jsx("div", { className: "cta-glow", "aria-hidden": "true" }),
    /* @__PURE__ */ jsxs("div", { className: "cta-inner", children: [
      /* @__PURE__ */ jsx("h2", { id: "cta-title", children: title }),
      /* @__PURE__ */ jsx("p", { children: text }),
      /* @__PURE__ */ jsxs("div", { className: "btn-row", children: [
        /* @__PURE__ */ jsx(Button, { to: p.to, variant: "light", size: "lg", arrow: true, children: p.label }),
        /* @__PURE__ */ jsx(Button, { to: s.to, variant: "outline-light", size: "lg", children: s.label })
      ] })
    ] })
  ] }) }) });
}
function PageHero({ title, text, children, dark = false, aside, className = "" }) {
  return /* @__PURE__ */ jsxs("header", { className: `page-hero ${dark ? "is-dark" : ""} ${aside ? "has-aside" : ""} ${className}`, children: [
    /* @__PURE__ */ jsx("div", { className: "hero-grid-bg", "aria-hidden": "true" }),
    /* @__PURE__ */ jsxs("div", { className: "container page-hero-inner", children: [
      /* @__PURE__ */ jsxs("div", { className: "page-hero-copy", children: [
        /* @__PURE__ */ jsx("h1", { className: "enter", style: { "--i": 0 }, children: title }),
        text && /* @__PURE__ */ jsx("p", { className: "lead enter", style: { "--i": 1 }, children: text }),
        children && /* @__PURE__ */ jsx("div", { className: "enter", style: { "--i": 2 }, children })
      ] }),
      aside && /* @__PURE__ */ jsx("div", { className: "page-hero-aside enter", style: { "--i": 2 }, children: aside })
    ] })
  ] });
}
function Logo({ light = false }) {
  return /* @__PURE__ */ jsxs(Link, { to: "/", className: `logo ${light ? "is-light" : ""}`, "aria-label": "DistroFusion home", children: [
    /* @__PURE__ */ jsx(PackageOpen, { className: "logo-mark", size: 32, strokeWidth: 2.25, "aria-hidden": "true" }),
    /* @__PURE__ */ jsx("span", { className: "logo-word", children: "DistroFusion" })
  ] });
}
function Dropdown({ label, to, items, id: id2 }) {
  const [open, setOpen] = useState(false);
  const wrap = useRef(null);
  const timer = useRef(void 0);
  const { pathname } = useLocation();
  useEffect(() => setOpen(false), [pathname]);
  const show = () => {
    window.clearTimeout(timer.current);
    setOpen(true);
  };
  const press2 = (e) => e.detail === 0 ? setOpen((v) => !v) : show();
  const hide = () => {
    timer.current = window.setTimeout(() => setOpen(false), 120);
  };
  return /* @__PURE__ */ jsxs(
    "li",
    {
      ref: wrap,
      className: "nav-item has-menu",
      onPointerEnter: (e) => e.pointerType === "mouse" && show(),
      onPointerLeave: (e) => e.pointerType === "mouse" && hide(),
      onBlur: (e) => {
        if (!wrap.current?.contains(e.relatedTarget)) setOpen(false);
      },
      onKeyDown: (e) => {
        if (e.key === "Escape" && open) {
          setOpen(false);
          wrap.current?.querySelector("button")?.focus();
        }
      },
      children: [
        to ? /* @__PURE__ */ jsxs("div", { className: "nav-split", children: [
          /* @__PURE__ */ jsx(NavLink, { to, end: false, className: "nav-link", children: label }),
          /* @__PURE__ */ jsx("button", { type: "button", className: "nav-chev", "aria-label": `${label} menu`, "aria-expanded": open, "aria-controls": id2, onClick: press2, children: /* @__PURE__ */ jsx(ChevronDown, { size: 14, className: open ? "rot" : "", "aria-hidden": "true" }) })
        ] }) : /* @__PURE__ */ jsxs("button", { type: "button", className: "nav-link nav-btn", "aria-expanded": open, "aria-controls": id2, onClick: press2, children: [
          label,
          /* @__PURE__ */ jsx(ChevronDown, { size: 14, className: open ? "rot" : "", "aria-hidden": "true" })
        ] }),
        /* @__PURE__ */ jsx(AnimatePresence, { children: open && /* @__PURE__ */ jsx(
          m.ul,
          {
            id: id2,
            className: "menu",
            initial: { opacity: 0, y: 8, scale: 0.98 },
            animate: { opacity: 1, y: 0, scale: 1 },
            exit: { opacity: 0, y: 6, scale: 0.98 },
            transition: { duration: 0.16, ease: [0.2, 0.8, 0.2, 1] },
            children: items.map((it) => /* @__PURE__ */ jsx("li", { children: it.to ? /* @__PURE__ */ jsx(Link, { to: it.to, className: "menu-link", onClick: () => setOpen(false), children: it.label }) : /* @__PURE__ */ jsxs("span", { className: "menu-link is-soon", "aria-disabled": "true", children: [
              it.label,
              /* @__PURE__ */ jsx("em", { children: "Soon" })
            ] }) }, it.label))
          }
        ) })
      ]
    }
  );
}
function Header() {
  const [scrolled, setScrolled] = useState(false);
  const [mobile, setMobile] = useState(false);
  const toggle = useRef(null);
  const panel = useRef(null);
  const { pathname, hash } = useLocation();
  useEffect(() => {
    const on = () => setScrolled(window.scrollY > 8);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  const close = useCallback(() => setMobile(false), []);
  useEffect(() => close(), [pathname, hash, close]);
  useEffect(() => {
    if (!mobile) return;
    const prev = document.documentElement.style.overflow;
    document.documentElement.style.overflow = "hidden";
    const key = (e) => {
      if (e.key === "Escape") {
        setMobile(false);
        toggle.current?.focus();
      }
      if (e.key === "Tab" && panel.current) {
        const f = panel.current.querySelectorAll("a[href],button:not([disabled])");
        const all = [toggle.current, ...Array.from(f)];
        const first = all[0], last = all[all.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener("keydown", key);
    return () => {
      document.documentElement.style.overflow = prev;
      document.removeEventListener("keydown", key);
    };
  }, [mobile]);
  return /* @__PURE__ */ jsxs("header", { className: `site-header ${scrolled ? "is-scrolled" : ""} ${mobile ? "is-open" : ""}`, children: [
    /* @__PURE__ */ jsxs("div", { className: "container header-inner", children: [
      /* @__PURE__ */ jsx(Logo, {}),
      /* @__PURE__ */ jsx("nav", { className: "nav-desktop", "aria-label": "Primary", children: /* @__PURE__ */ jsxs("ul", { children: [
        /* @__PURE__ */ jsx("li", { className: "nav-item", children: /* @__PURE__ */ jsx(NavLink, { to: NAV.product.to, className: "nav-link", children: NAV.product.label }) }),
        /* @__PURE__ */ jsx(Dropdown, { id: "menu-solutions", label: NAV.solutions.label, to: NAV.solutions.to, items: NAV.solutions.children }),
        /* @__PURE__ */ jsx("li", { className: "nav-item", children: /* @__PURE__ */ jsx(NavLink, { to: NAV.features.to, className: "nav-link", children: NAV.features.label }) }),
        /* @__PURE__ */ jsx("li", { className: "nav-item", children: /* @__PURE__ */ jsx(NavLink, { to: NAV.pricing.to, className: "nav-link", children: NAV.pricing.label }) }),
        /* @__PURE__ */ jsx(Dropdown, { id: "menu-resources", label: NAV.resources.label, items: NAV.resources.children }),
        /* @__PURE__ */ jsx("li", { className: "nav-item", children: /* @__PURE__ */ jsx(NavLink, { to: NAV.about.to, className: "nav-link", children: NAV.about.label }) }),
        /* @__PURE__ */ jsx("li", { className: "nav-item", children: /* @__PURE__ */ jsx(NavLink, { to: NAV.contact.to, className: "nav-link", children: NAV.contact.label }) })
      ] }) }),
      /* @__PURE__ */ jsx("div", { className: "header-cta", children: /* @__PURE__ */ jsx(Button, { to: NAV.cta.to, size: "md", children: NAV.cta.label }) }),
      /* @__PURE__ */ jsx(
        "button",
        {
          ref: toggle,
          type: "button",
          className: "burger",
          "aria-label": mobile ? "Close menu" : "Open menu",
          "aria-expanded": mobile,
          "aria-controls": "mobile-menu",
          onClick: () => setMobile((v) => !v),
          children: mobile ? /* @__PURE__ */ jsx(X, { size: 22, "aria-hidden": "true" }) : /* @__PURE__ */ jsx(Menu, { size: 22, "aria-hidden": "true" })
        }
      )
    ] }),
    /* @__PURE__ */ jsx(AnimatePresence, { children: mobile && /* @__PURE__ */ jsxs(Fragment, { children: [
      /* @__PURE__ */ jsx(m.div, { className: "mobile-backdrop", onClick: close, initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 }, transition: { duration: 0.2 }, "aria-hidden": "true" }),
      /* @__PURE__ */ jsxs(
        m.div,
        {
          id: "mobile-menu",
          ref: panel,
          className: "mobile-panel",
          role: "dialog",
          "aria-modal": "true",
          "aria-label": "Menu",
          initial: { opacity: 0, y: -12 },
          animate: { opacity: 1, y: 0 },
          exit: { opacity: 0, y: -8 },
          transition: { duration: 0.22, ease: [0.2, 0.8, 0.2, 1] },
          children: [
            /* @__PURE__ */ jsx("nav", { "aria-label": "Mobile", children: /* @__PURE__ */ jsxs("ul", { children: [
              /* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsx(Link, { to: NAV.product.to, onClick: close, children: NAV.product.label }) }),
              /* @__PURE__ */ jsxs("li", { children: [
                /* @__PURE__ */ jsx(Link, { to: NAV.solutions.to, onClick: close, children: NAV.solutions.label }),
                /* @__PURE__ */ jsx("ul", { className: "sub", children: /* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsx(Link, { to: "/solutions/food-distributors", onClick: close, children: "Food Distributors" }) }) })
              ] }),
              /* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsx(Link, { to: NAV.features.to, onClick: close, children: NAV.features.label }) }),
              /* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsx(Link, { to: NAV.pricing.to, onClick: close, children: NAV.pricing.label }) }),
              /* @__PURE__ */ jsxs("li", { children: [
                /* @__PURE__ */ jsx("span", { className: "group-label", children: NAV.resources.label }),
                /* @__PURE__ */ jsx("ul", { className: "sub", children: NAV.resources.children.map((c) => /* @__PURE__ */ jsx("li", { children: c.to ? /* @__PURE__ */ jsx(Link, { to: c.to, onClick: close, children: c.label }) : /* @__PURE__ */ jsxs("span", { className: "is-soon", "aria-disabled": "true", children: [
                  c.label,
                  /* @__PURE__ */ jsx("em", { children: "Soon" })
                ] }) }, c.label)) })
              ] }),
              /* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsx(Link, { to: NAV.about.to, onClick: close, children: NAV.about.label }) }),
              /* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsx(Link, { to: NAV.contact.to, onClick: close, children: NAV.contact.label }) })
            ] }) }),
            /* @__PURE__ */ jsx(Button, { to: NAV.cta.to, block: true, size: "lg", onClick: close, children: NAV.cta.label })
          ]
        }
      )
    ] }) })
  ] });
}
const SOCIAL_ICONS = { Twitter, LinkedIn: Linkedin, YouTube: Youtube };
function Footer() {
  return /* @__PURE__ */ jsx("footer", { className: "site-footer", children: /* @__PURE__ */ jsxs("div", { className: "container", children: [
    /* @__PURE__ */ jsxs("div", { className: "footer-grid", children: [
      /* @__PURE__ */ jsxs("div", { className: "footer-brand", children: [
        /* @__PURE__ */ jsx(Logo, { light: true }),
        /* @__PURE__ */ jsx("p", { children: FOOTER.blurb }),
        /* @__PURE__ */ jsx("ul", { className: "social", "aria-label": "Social media", children: FOOTER.social.map((s) => {
          const I = SOCIAL_ICONS[s.label];
          return /* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsx("a", { href: s.href, target: "_blank", rel: "noopener noreferrer", "aria-label": s.label, children: /* @__PURE__ */ jsx(I, { size: 16, "aria-hidden": "true" }) }) }, s.label);
        }) })
      ] }),
      FOOTER.columns.map((col) => /* @__PURE__ */ jsxs("nav", { className: "footer-col", "aria-label": col.title, children: [
        /* @__PURE__ */ jsx("h2", { children: col.title }),
        /* @__PURE__ */ jsx("ul", { children: col.links.map((l) => /* @__PURE__ */ jsx("li", { children: l.to ? /* @__PURE__ */ jsx(AppLink, { to: l.to, children: l.label }) : /* @__PURE__ */ jsxs("span", { className: "is-soon", "aria-disabled": "true", children: [
          l.label,
          /* @__PURE__ */ jsx("em", { children: "Soon" })
        ] }) }, l.label)) })
      ] }, col.title))
    ] }),
    /* @__PURE__ */ jsxs("div", { className: "footer-bottom", children: [
      /* @__PURE__ */ jsx("p", { children: FOOTER.copyright }),
      /* @__PURE__ */ jsx("p", { children: FOOTER.tagline })
    ] })
  ] }) });
}
const __vite_import_meta_env__ = {};
const SITE_URL = __vite_import_meta_env__?.VITE_SITE_URL?.replace(/\/$/, "") || "https://distrofusion.com";
const SITE_NAME = "DistroFusion";
const org = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: SITE_NAME,
  url: SITE_URL,
  email: CONTACT.email,
  telephone: CONTACT.phone
};
const website = { "@context": "https://schema.org", "@type": "WebSite", name: SITE_NAME, url: SITE_URL };
const ROUTES = [
  {
    path: "/",
    title: "DistroFusion | Wholesale + Shopify Inventory Software for Small Distributors",
    description: "DistroFusion brings inventory, purchasing, wholesale sales, warehouse, delivery, and reporting into one connected platform for distributors and wholesalers.",
    jsonLd: [org, website]
  },
  {
    path: "/product",
    title: "Product | DistroFusion",
    description: "A complete operating platform for modern distributors: inventory, purchasing, sales, warehouse, delivery, AR, reporting, and integrations in one system."
  },
  {
    path: "/solutions",
    title: "Solutions | DistroFusion",
    description: "Solutions for every operations team: small, food, grocery, importer, multi-warehouse and Shopify distributors, plus B2B sales, warehouse and delivery teams."
  },
  {
    path: "/solutions/food-distributors",
    title: "Food Distributor Software | DistroFusion",
    description: "Inventory and distribution software built for food wholesalers. Manage expiry dates, track lots, and ensure compliance without the overhead of enterprise ERPs."
  },
  {
    path: "/features",
    title: "Features | DistroFusion",
    description: "Inventory, batch tracking, purchasing, wholesale sales, warehouse, delivery, finance, and reporting — all in one platform built for distributors."
  },
  {
    path: "/pricing",
    title: "Pricing | DistroFusion",
    description: "Simple, transparent pricing for distribution businesses of every size. Start free, scale as you grow.",
    jsonLd: [
      {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: PRICING.faq.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } }))
      }
    ]
  },
  {
    path: "/about",
    title: "About | DistroFusion",
    description: "DistroFusion was created to solve real operational problems faced by small and mid-sized distributors using spreadsheets and disconnected systems."
  },
  {
    path: "/contact",
    title: "Contact Us | DistroFusion",
    description: "Contact our team. We're here to answer any questions about DistroFusion, from sales and product support to partnerships."
  },
  {
    path: "/book-demo",
    title: "Book a Demo | DistroFusion",
    description: "Book a personalized tour with one of our distribution experts — a 30-minute live walkthrough, usually within 48 hours."
  },
  {
    path: "/start-free-trial",
    title: "Start Free Trial | DistroFusion",
    description: "Set up your DistroFusion workspace in a few easy steps.",
    inSitemap: false
  },
  {
    path: "/privacy",
    title: "Privacy Policy | DistroFusion",
    description: "The DistroFusion Privacy Policy: what we collect, how we use it, and your rights."
  },
  {
    path: "/terms",
    title: "Terms of Service | DistroFusion",
    description: "The DistroFusion Terms of Service for business-to-business distribution management software."
  }
];
const NOT_FOUND_META = {
  path: "/404",
  title: "404 Page Not Found | DistroFusion",
  description: "This page could not be found. Return to the DistroFusion homepage.",
  noCanonical: true
};
function metaFor(pathname) {
  const clean = pathname.replace(/\/+$/, "") || "/";
  return ROUTES.find((r) => r.path === clean) ?? NOT_FOUND_META;
}
const canonical = (path) => `${SITE_URL}${path === "/" ? "/" : path}`;
const esc = (s) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
const OG_IMAGE = `${SITE_URL}/opengraph.jpg`;
function renderHead(m2) {
  const url = canonical(m2.path === "/404" ? "/" : m2.path);
  const tags = [
    `<title>${esc(m2.title)}</title>`,
    `<meta name="description" content="${esc(m2.description)}" />`,
    `<meta name="robots" content="index, follow" />`,
    ...m2.noCanonical ? [] : [`<link rel="canonical" href="${url}" />`],
    `<meta property="og:site_name" content="${SITE_NAME}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:title" content="${esc(m2.title)}" />`,
    `<meta property="og:description" content="${esc(m2.description)}" />`,
    `<meta property="og:url" content="${url}" />`,
    `<meta property="og:image" content="${OG_IMAGE}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${esc(m2.title)}" />`,
    `<meta name="twitter:description" content="${esc(m2.description)}" />`,
    `<meta name="twitter:image" content="${OG_IMAGE}" />`
  ];
  for (const ld of m2.jsonLd ?? []) tags.push(`<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, "\\u003c")}<\/script>`);
  return tags.join("\n    ");
}
function setMeta(sel, attr, key, content) {
  let el = document.head.querySelector(sel);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
}
function applyHead(m2) {
  const url = canonical(m2.path === "/404" ? "/" : m2.path);
  document.title = m2.title;
  setMeta('meta[name="description"]', "name", "description", m2.description);
  setMeta('meta[name="robots"]', "name", "robots", "index, follow");
  setMeta('meta[property="og:title"]', "property", "og:title", m2.title);
  setMeta('meta[property="og:description"]', "property", "og:description", m2.description);
  setMeta('meta[property="og:url"]', "property", "og:url", url);
  setMeta('meta[name="twitter:title"]', "name", "twitter:title", m2.title);
  setMeta('meta[name="twitter:description"]', "name", "twitter:description", m2.description);
  let link = document.head.querySelector('link[rel="canonical"]');
  if (m2.noCanonical) {
    link?.remove();
    return;
  }
  if (!link) {
    link = document.createElement("link");
    link.rel = "canonical";
    document.head.appendChild(link);
  }
  link.href = url;
  document.head.querySelectorAll('script[type="application/ld+json"]').forEach((n) => {
    if (!m2.jsonLd?.length) n.remove();
  });
}
function ScrollProgress() {
  const reduce = useReducedMotion();
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 140, damping: 28, restDelta: 1e-3 });
  if (reduce) return null;
  return /* @__PURE__ */ jsx(m.div, { className: "scroll-progress", style: { scaleX }, "aria-hidden": "true" });
}
function Spotlight() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const move = (e) => {
      if (e.pointerType !== "mouse") return;
      const el = e.target.closest(".spot");
      if (!el) return;
      const r = el.getBoundingClientRect();
      const x = e.clientX - r.left;
      const y = e.clientY - r.top;
      el.style.setProperty("--mx", `${x}px`);
      el.style.setProperty("--my", `${y}px`);
      if (el.classList.contains("tilt-card")) {
        el.style.setProperty("--ry", `${(x / r.width - 0.5) * 6}deg`);
        el.style.setProperty("--rx", `${(0.5 - y / r.height) * 6}deg`);
      }
    };
    const leave = (e) => {
      const el = e.target.closest(".tilt-card");
      if (el && !el.contains(e.relatedTarget)) {
        el.style.removeProperty("--rx");
        el.style.removeProperty("--ry");
      }
    };
    document.addEventListener("pointermove", move, { passive: true });
    document.addEventListener("pointerout", leave, { passive: true });
    return () => {
      document.removeEventListener("pointermove", move);
      document.removeEventListener("pointerout", leave);
    };
  }, []);
  return null;
}
function RouteEffects() {
  const { pathname, hash } = useLocation();
  const first = useRef(true);
  useEffect(() => {
    applyHead(metaFor(pathname));
  }, [pathname]);
  useEffect(() => {
    const isFirst = first.current;
    first.current = false;
    if (hash) {
      const id2 = decodeURIComponent(hash.slice(1));
      let tries = 0;
      const go = () => {
        const el = document.getElementById(id2);
        if (el) {
          el.scrollIntoView({ behavior: isFirst ? "auto" : "smooth", block: "start" });
          return;
        }
        if (tries++ < 20) window.setTimeout(go, 50);
      };
      go();
      return;
    }
    if (isFirst) return;
    window.scrollTo({ top: 0, behavior: "auto" });
    document.getElementById("main")?.focus({ preventScroll: true });
  }, [pathname, hash]);
  return null;
}
function Layout({ children }) {
  const { pathname } = useLocation();
  return /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsx("a", { className: "skip-link", href: "#main", children: "Skip to content" }),
    /* @__PURE__ */ jsx(ScrollProgress, {}),
    /* @__PURE__ */ jsx(RouteEffects, {}),
    /* @__PURE__ */ jsx(Spotlight, {}),
    /* @__PURE__ */ jsx(Header, {}),
    /* @__PURE__ */ jsx("main", { id: "main", tabIndex: -1, className: "page", children }, pathname),
    /* @__PURE__ */ jsx(Footer, {})
  ] });
}
function DashboardPreview() {
  const d = HOME.dashboard;
  return /* @__PURE__ */ jsxs("div", { className: "dash", children: [
    /* @__PURE__ */ jsxs("div", { className: "dash-bar", "aria-hidden": "true", children: [
      /* @__PURE__ */ jsx("i", {}),
      /* @__PURE__ */ jsx("i", {}),
      /* @__PURE__ */ jsx("i", {}),
      /* @__PURE__ */ jsx("span", { className: "dash-url", children: d.url })
    ] }),
    /* @__PURE__ */ jsxs("div", { className: "dash-body", children: [
      /* @__PURE__ */ jsxs("aside", { className: "dash-side", "aria-hidden": "true", children: [
        /* @__PURE__ */ jsxs("div", { className: "dash-brand", children: [
          /* @__PURE__ */ jsx("span", {}),
          /* @__PURE__ */ jsx("b", {})
        ] }),
        d.nav.map((n, i2) => /* @__PURE__ */ jsxs("div", { className: `dash-nav ${i2 === 0 ? "is-active" : ""}`, children: [
          /* @__PURE__ */ jsx("span", { className: "dash-nav-dot" }),
          /* @__PURE__ */ jsx("span", { className: "dash-nav-label", children: n })
        ] }, n))
      ] }),
      /* @__PURE__ */ jsxs("div", { className: "dash-main", children: [
        /* @__PURE__ */ jsx("ul", { className: "dash-stats", children: d.stats.map((s, i2) => /* @__PURE__ */ jsxs("li", { className: `dash-stat s${i2}`, children: [
          /* @__PURE__ */ jsx("span", { className: "dash-ico", "aria-hidden": "true" }),
          /* @__PURE__ */ jsx(Ticker, { value: s.value }),
          /* @__PURE__ */ jsx("span", { children: s.label })
        ] }, s.label)) }),
        /* @__PURE__ */ jsxs("div", { className: "dash-panel", "aria-hidden": "true", children: [
          /* @__PURE__ */ jsxs("div", { className: "dash-panel-head", children: [
            /* @__PURE__ */ jsx("b", {}),
            /* @__PURE__ */ jsx("i", {})
          ] }),
          [90, 65, 80, 45, 70].map((w, i2) => /* @__PURE__ */ jsxs("div", { className: "dash-row", children: [
            /* @__PURE__ */ jsx("span", { className: "dash-tag" }),
            /* @__PURE__ */ jsx("span", { className: "dash-track", children: /* @__PURE__ */ jsx("span", { className: `dash-fill ${i2 % 2 ? "alt" : ""}`, style: { width: `${w}%`, animationDelay: `${0.9 + i2 * 0.1}s` } }) }),
            /* @__PURE__ */ jsx("span", { className: "dash-num" })
          ] }, i2))
        ] })
      ] })
    ] })
  ] });
}
function PlanCards({ plans, showContact = false, cta = PRICING.cta, headingLevel = 3 }) {
  const H = `h${headingLevel}`;
  return /* @__PURE__ */ jsx("div", { className: "plans", children: plans.map((p, i2) => /* @__PURE__ */ jsxs(Reveal, { delay: i2 * 90, className: `spot plan ${p.highlighted ? "is-featured" : ""}`, children: [
    p.highlighted && /* @__PURE__ */ jsx("span", { className: "plan-badge", children: PRICING.popular }),
    /* @__PURE__ */ jsx(H, { className: "plan-name", children: p.name }),
    /* @__PURE__ */ jsx("p", { className: "plan-desc", children: p.description }),
    showContact && /* @__PURE__ */ jsx("p", { className: "plan-price", children: PRICING.contact }),
    /* @__PURE__ */ jsx("ul", { className: "plan-list", children: p.features.map((f) => /* @__PURE__ */ jsxs("li", { children: [
      /* @__PURE__ */ jsx("span", { className: "tick", children: /* @__PURE__ */ jsx(CheckIcon, { size: 12 }) }),
      f
    ] }, f)) }),
    /* @__PURE__ */ jsx(Button, { to: "/book-demo", variant: p.highlighted ? "primary" : "outline", block: true, arrow: p.highlighted, children: cta })
  ] }, p.id)) });
}
const PROBLEM_ICONS = [PackageX, Timer, CalendarX2, EyeOff];
const INDUSTRY_ICONS = [ShoppingBasket, Utensils, Ship, Beer, Package, ChefHat, Store, ShoppingBag];
const i = (n) => ({ "--i": n });
function Flow({ steps }) {
  const ref = useRef(null);
  const [done, setDone] = useState(0);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 80%", "end 55%"] });
  useMotionValueEvent(scrollYProgress, "change", (p) => setDone(Math.round(p * steps.length)));
  return /* @__PURE__ */ jsx("ol", { className: "flow", ref, children: steps.map((s, n) => /* @__PURE__ */ jsxs(Reveal, { as: "li", delay: n * 70, className: `flow-step ${n < done ? "is-done" : ""}`, children: [
    /* @__PURE__ */ jsx("span", { className: "flow-node", children: n + 1 }),
    /* @__PURE__ */ jsx("span", { className: "flow-label", children: s })
  ] }, s)) });
}
function Home() {
  const plans = usePlans();
  const { modules, problems, workflow, industries, why, steps, integrations, pricing } = HOME;
  return /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsxs("section", { className: "hero spot", "aria-labelledby": "hero-title", children: [
      /* @__PURE__ */ jsx("div", { className: "aurora", "aria-hidden": "true" }),
      /* @__PURE__ */ jsx(MorphBlob, { className: "hero-morph" }),
      /* @__PURE__ */ jsx("div", { className: "hero-grid-bg", "aria-hidden": "true" }),
      /* @__PURE__ */ jsx(Parallax, { className: "hero-blob blob-a", distance: 60 }),
      /* @__PURE__ */ jsx(Parallax, { className: "hero-blob blob-b", distance: 30 }),
      /* @__PURE__ */ jsxs("div", { className: "container hero-inner", children: [
        /* @__PURE__ */ jsxs("div", { className: "hero-copy", children: [
          /* @__PURE__ */ jsxs("p", { className: "eyebrow-pill enter", style: i(0), children: [
            /* @__PURE__ */ jsx("span", { className: "dot", "aria-hidden": "true" }),
            HOME.eyebrow
          ] }),
          /* @__PURE__ */ jsxs("h1", { id: "hero-title", className: "split", children: [
            /* @__PURE__ */ jsx(SplitWords, { text: HOME.h1Lead }),
            /* @__PURE__ */ jsx(SplitWords, { text: HOME.h1Accent, accent: true, start: HOME.h1Lead.trim().split(/\s+/).length })
          ] }),
          /* @__PURE__ */ jsx("p", { className: "lead enter", style: i(2), children: HOME.lead }),
          /* @__PURE__ */ jsxs("div", { className: "btn-row enter", style: i(3), children: [
            /* @__PURE__ */ jsx(Button, { to: "/book-demo", size: "lg", arrow: true, children: CTA.demo }),
            /* @__PURE__ */ jsx(Button, { to: "/start-free-trial", variant: "outline", size: "lg", children: CTA.trial })
          ] })
        ] }),
        /* @__PURE__ */ jsxs("div", { className: "hero-visual enter", style: i(2), children: [
          /* @__PURE__ */ jsx(Parallax, { className: "hero-art", distance: 22, children: /* @__PURE__ */ jsx(Picture, { name: "inventory", alt: "Illustration of inventory visibility across multiple warehouse locations", sizes: "(min-width: 1024px) 420px, 70vw", priority: true }) }),
          /* @__PURE__ */ jsx(Tilt, { className: "hero-tilt", max: 4, children: /* @__PURE__ */ jsx(DashboardPreview, {}) })
        ] })
      ] })
    ] }),
    /* @__PURE__ */ jsx(Marquee, { items: modules.items.map((m2) => m2.title) }),
    /* @__PURE__ */ jsx("section", { className: "section section-soft", "aria-labelledby": "problems-title", children: /* @__PURE__ */ jsxs("div", { className: "container split-head", children: [
      /* @__PURE__ */ jsx("div", { className: "split-head-copy", children: /* @__PURE__ */ jsx(Reveal, { children: /* @__PURE__ */ jsx("h2", { id: "problems-title", className: "display", children: problems.title }) }) }),
      /* @__PURE__ */ jsx("ul", { className: "problem-grid", children: problems.items.map((p, n) => {
        const Icon2 = PROBLEM_ICONS[n];
        return /* @__PURE__ */ jsxs(Reveal, { as: "li", delay: n * 80, className: "problem", children: [
          /* @__PURE__ */ jsx("span", { className: "problem-ico", children: /* @__PURE__ */ jsx(Icon2, { size: 22, strokeWidth: 1.75, "aria-hidden": "true" }) }),
          /* @__PURE__ */ jsx("h3", { children: p.title }),
          /* @__PURE__ */ jsx("p", { children: p.text })
        ] }, p.title);
      }) })
    ] }) }),
    /* @__PURE__ */ jsx(WaveDivider, { color: "var(--ink-900)" }),
    /* @__PURE__ */ jsxs("section", { className: "section section-dark workflow", "aria-labelledby": "workflow-title", children: [
      /* @__PURE__ */ jsx("div", { className: "dark-grid", "aria-hidden": "true" }),
      /* @__PURE__ */ jsxs("div", { className: "container", children: [
        /* @__PURE__ */ jsx(SectionHead, { dark: true, title: /* @__PURE__ */ jsx("span", { id: "workflow-title", children: workflow.title }), text: workflow.text }),
        /* @__PURE__ */ jsx(Flow, { steps: workflow.steps })
      ] })
    ] }),
    /* @__PURE__ */ jsx(WaveDivider, { color: "var(--ink-900)", flip: true }),
    /* @__PURE__ */ jsx("section", { className: "section", "aria-labelledby": "modules-title", children: /* @__PURE__ */ jsxs("div", { className: "container", children: [
      /* @__PURE__ */ jsx(SectionHead, { title: /* @__PURE__ */ jsx("span", { id: "modules-title", children: modules.title }), text: modules.text }),
      /* @__PURE__ */ jsx("div", { className: "bento", children: modules.items.map((m2, n) => {
        const big = n === 0;
        const wide = n === 7;
        return /* @__PURE__ */ jsxs(
          Reveal,
          {
            as: "article",
            delay: n % 4 * 70,
            className: `spot tilt-card bento-card ${big ? "is-big" : ""} ${wide ? "is-wide" : ""}`,
            children: [
              /* @__PURE__ */ jsx("div", { className: "bento-media", children: /* @__PURE__ */ jsx(Picture, { name: m2.img, alt: FEATURES.modules.find((f) => f.img === m2.img)?.imgAlt ?? m2.title, sizes: big ? "(min-width: 1024px) 520px, 92vw" : "(min-width: 1024px) 300px, 92vw" }) }),
              /* @__PURE__ */ jsxs("div", { className: "bento-body", children: [
                /* @__PURE__ */ jsx("span", { className: "icon-chip", children: /* @__PURE__ */ jsx(ModuleIcon, { name: m2.icon }) }),
                /* @__PURE__ */ jsx("h3", { children: m2.title }),
                /* @__PURE__ */ jsx("p", { children: m2.text }),
                /* @__PURE__ */ jsxs(AppLink, { to: m2.to, className: "link-arrow stretch", children: [
                  modules.learnMore,
                  /* @__PURE__ */ jsx(ArrowUpRight, { size: 16, "aria-hidden": "true" }),
                  /* @__PURE__ */ jsxs("span", { className: "sr-only", children: [
                    ": ",
                    m2.title
                  ] })
                ] })
              ] })
            ]
          },
          m2.title
        );
      }) })
    ] }) }),
    /* @__PURE__ */ jsx("section", { className: "section section-soft", "aria-labelledby": "industries-title", children: /* @__PURE__ */ jsxs("div", { className: "container", children: [
      /* @__PURE__ */ jsx(SectionHead, { title: /* @__PURE__ */ jsx("span", { id: "industries-title", children: industries.title }), text: industries.text }),
      /* @__PURE__ */ jsx("ul", { className: "industry-grid", children: industries.items.map((it, n) => {
        const Icon2 = INDUSTRY_ICONS[n];
        return /* @__PURE__ */ jsxs(Reveal, { as: "li", delay: n % 2 * 70, className: "industry", children: [
          /* @__PURE__ */ jsx("span", { className: "industry-ico", children: /* @__PURE__ */ jsx(Icon2, { size: 22, strokeWidth: 1.6, "aria-hidden": "true" }) }),
          /* @__PURE__ */ jsxs("div", { children: [
            /* @__PURE__ */ jsx("h3", { children: it.title }),
            /* @__PURE__ */ jsx("p", { children: it.text })
          ] })
        ] }, it.title);
      }) })
    ] }) }),
    /* @__PURE__ */ jsx("section", { className: "section", "aria-labelledby": "why-title", children: /* @__PURE__ */ jsxs("div", { className: "container why", children: [
      /* @__PURE__ */ jsx("div", { className: "why-media", children: /* @__PURE__ */ jsx(Parallax, { distance: 18, children: /* @__PURE__ */ jsx(ClipReveal, { children: /* @__PURE__ */ jsx("div", { className: "media-frame", children: /* @__PURE__ */ jsx(Picture, { name: "built-around-real-operations", alt: why.imageAlt, sizes: "(min-width: 1024px) 560px, 92vw" }) }) }) }) }),
      /* @__PURE__ */ jsxs("div", { className: "why-copy", children: [
        /* @__PURE__ */ jsx(Reveal, { children: /* @__PURE__ */ jsx("h2", { id: "why-title", className: "display", children: why.title }) }),
        /* @__PURE__ */ jsx(TraceRail, { children: /* @__PURE__ */ jsx("ul", { className: "why-list", children: why.items.map((w, n) => /* @__PURE__ */ jsxs(Reveal, { as: "li", delay: n * 80, className: "why-item", children: [
          /* @__PURE__ */ jsx("span", { className: "why-n", "aria-hidden": "true", children: String(n + 1).padStart(2, "0") }),
          /* @__PURE__ */ jsxs("div", { children: [
            /* @__PURE__ */ jsx("h3", { children: w.title }),
            /* @__PURE__ */ jsx("p", { children: w.text })
          ] })
        ] }, w.title)) }) })
      ] })
    ] }) }),
    /* @__PURE__ */ jsx("section", { className: "section section-tint", "aria-labelledby": "steps-title", children: /* @__PURE__ */ jsxs("div", { className: "container", children: [
      /* @__PURE__ */ jsx(SectionHead, { title: /* @__PURE__ */ jsx("span", { id: "steps-title", children: steps.title }), text: steps.text }),
      /* @__PURE__ */ jsx("ol", { className: "steps", children: steps.items.map((s, n) => /* @__PURE__ */ jsxs(Reveal, { as: "li", delay: n * 100, className: "step", children: [
        /* @__PURE__ */ jsx("span", { className: "step-n", children: s.n }),
        /* @__PURE__ */ jsx("h3", { children: s.title }),
        /* @__PURE__ */ jsx("p", { children: s.text })
      ] }, s.n)) })
    ] }) }),
    /* @__PURE__ */ jsx("section", { className: "section", "aria-labelledby": "integrations-title", children: /* @__PURE__ */ jsxs("div", { className: "container", children: [
      /* @__PURE__ */ jsx(SectionHead, { title: /* @__PURE__ */ jsx("span", { id: "integrations-title", children: integrations.title }), text: integrations.text }),
      /* @__PURE__ */ jsx(Reveal, { children: /* @__PURE__ */ jsx(IntegrationBeam, { items: integrations.items }) }),
      /* @__PURE__ */ jsx("ul", { className: "int-grid", children: integrations.items.map((it, n) => {
        const Icon2 = INTEGRATION_ICONS[it.key];
        return /* @__PURE__ */ jsxs(Reveal, { as: "li", delay: n % 4 * 60, className: `int ${it.available ? "is-on" : ""}`, children: [
          /* @__PURE__ */ jsxs("div", { className: "int-top", children: [
            /* @__PURE__ */ jsx("span", { className: "int-ico", children: /* @__PURE__ */ jsx(Icon2, { size: 20, strokeWidth: 1.75, "aria-hidden": "true" }) }),
            /* @__PURE__ */ jsx("span", { className: `pill ${it.available ? "pill-ok" : "pill-soon"}`, children: it.available ? integrations.available : integrations.soon })
          ] }),
          /* @__PURE__ */ jsx("h3", { children: it.title }),
          /* @__PURE__ */ jsx("p", { children: it.text })
        ] }, it.key);
      }) })
    ] }) }),
    /* @__PURE__ */ jsx("section", { className: "section section-soft", "aria-labelledby": "pricing-title", children: /* @__PURE__ */ jsxs("div", { className: "container", children: [
      /* @__PURE__ */ jsx(SectionHead, { title: /* @__PURE__ */ jsx("span", { id: "pricing-title", children: pricing.title }), text: pricing.text }),
      /* @__PURE__ */ jsx(PlanCards, { plans, cta: pricing.cta }),
      /* @__PURE__ */ jsx(Reveal, { className: "center-row", children: /* @__PURE__ */ jsxs(Link, { className: "link-arrow", to: "/pricing", children: [
        pricing.more,
        /* @__PURE__ */ jsx(ArrowUpRight, { size: 16, "aria-hidden": "true" })
      ] }) })
    ] }) }),
    /* @__PURE__ */ jsx(CtaBand, {})
  ] });
}
function Product() {
  const ids = useMemo(() => PRODUCT.modules.map((m2) => m2.id), []);
  const active = useScrollSpy(ids);
  return /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsx(
      PageHero,
      {
        title: /* @__PURE__ */ jsxs(Fragment, { children: [
          PRODUCT.titleLead,
          /* @__PURE__ */ jsx("span", { className: "accent-text", children: PRODUCT.titleTail })
        ] }),
        text: PRODUCT.text,
        aside: /* @__PURE__ */ jsx("div", { className: "media-frame", children: /* @__PURE__ */ jsx(Picture, { name: "built-around-real-operations", alt: PRODUCT.imageAlt, priority: true, sizes: "(min-width: 1024px) 520px, 92vw" }) })
      }
    ),
    /* @__PURE__ */ jsxs("div", { className: "container product-layout", children: [
      /* @__PURE__ */ jsx("nav", { className: "side-nav", "aria-label": "Product modules", children: /* @__PURE__ */ jsx("ol", { children: PRODUCT.modules.map((m2) => /* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsxs("a", { href: `#${m2.id}`, className: active === m2.id ? "is-active" : "", "aria-current": active === m2.id ? "location" : void 0, children: [
        /* @__PURE__ */ jsx(ModuleIcon, { name: m2.icon, size: 16 }),
        m2.label
      ] }) }, m2.id)) }) }),
      /* @__PURE__ */ jsx("div", { className: "product-modules", children: PRODUCT.modules.map((m2) => /* @__PURE__ */ jsxs(Reveal, { as: "section", id: m2.id, className: "pmod", children: [
        /* @__PURE__ */ jsxs("div", { className: "pmod-copy", children: [
          /* @__PURE__ */ jsxs("span", { className: "kicker-chip", children: [
            /* @__PURE__ */ jsx(ModuleIcon, { name: m2.icon, size: 16 }),
            m2.label
          ] }),
          /* @__PURE__ */ jsx("h2", { children: m2.title }),
          /* @__PURE__ */ jsx("p", { className: "pmod-problem", children: m2.problem }),
          /* @__PURE__ */ jsxs("p", { className: "pmod-outcome", children: [
            /* @__PURE__ */ jsx(ArrowRight, { size: 18, "aria-hidden": "true" }),
            /* @__PURE__ */ jsx("span", { children: m2.outcome })
          ] })
        ] }),
        /* @__PURE__ */ jsx("ul", { className: "pmod-points", children: m2.points.map((p) => /* @__PURE__ */ jsxs("li", { children: [
          /* @__PURE__ */ jsx("span", { className: "tick", children: /* @__PURE__ */ jsx(CheckIcon, { size: 12 }) }),
          p
        ] }, p)) })
      ] }, m2.id)) })
    ] }),
    /* @__PURE__ */ jsx(CtaBand, {})
  ] });
}
const ICONS$1 = [Store, ShoppingBasket, Ship, Network, ShoppingBag, BriefcaseBusiness, ClipboardList, Truck];
function Solutions() {
  return /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsx(
      PageHero,
      {
        title: SOLUTIONS.title,
        text: SOLUTIONS.text,
        aside: /* @__PURE__ */ jsx(Tilt, { max: 4, children: /* @__PURE__ */ jsx("div", { className: "media-frame", children: /* @__PURE__ */ jsx(Picture, { name: "inventory", alt: SOLUTIONS.imageAlt, priority: true, sizes: "(min-width: 1024px) 520px, 92vw" }) }) })
      }
    ),
    /* @__PURE__ */ jsx("section", { className: "section", children: /* @__PURE__ */ jsx("div", { className: "container", children: /* @__PURE__ */ jsx("ul", { className: "sol-grid", children: SOLUTIONS.items.map((it, n) => {
      const Icon2 = ICONS$1[n];
      return /* @__PURE__ */ jsxs(Reveal, { as: "li", delay: n % 4 * 70, className: "spot tilt-card sol-card", children: [
        /* @__PURE__ */ jsx("span", { className: "icon-chip", children: /* @__PURE__ */ jsx(Icon2, { size: 20, strokeWidth: 1.75, "aria-hidden": "true" }) }),
        /* @__PURE__ */ jsx("h2", { children: it.title }),
        /* @__PURE__ */ jsx("p", { children: it.text }),
        /* @__PURE__ */ jsxs(AppLink, { to: it.to, className: "link-arrow stretch", children: [
          SOLUTIONS.learnMore,
          /* @__PURE__ */ jsx(ArrowUpRight, { size: 16, "aria-hidden": "true" }),
          /* @__PURE__ */ jsxs("span", { className: "sr-only", children: [
            ": ",
            it.title
          ] })
        ] })
      ] }, it.title);
    }) }) }) }),
    /* @__PURE__ */ jsx(CtaBand, {})
  ] });
}
function FoodDistributors() {
  return /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsx(
      PageHero,
      {
        title: FOOD.title,
        text: FOOD.text,
        aside: /* @__PURE__ */ jsx(Tilt, { max: 4, children: /* @__PURE__ */ jsx("div", { className: "media-frame", children: /* @__PURE__ */ jsx(Picture, { name: "batch-expiry", alt: FOOD.imageAlt, priority: true, sizes: "(min-width: 1024px) 520px, 92vw" }) }) })
      }
    ),
    /* @__PURE__ */ jsx("section", { className: "section", children: /* @__PURE__ */ jsx("div", { className: "container", children: /* @__PURE__ */ jsx("ol", { className: "cap-grid", children: FOOD.items.map((t, n) => /* @__PURE__ */ jsxs(Reveal, { as: "li", delay: n % 2 * 70, className: "cap", children: [
      /* @__PURE__ */ jsx("span", { className: "cap-n", children: n + 1 }),
      /* @__PURE__ */ jsxs("div", { children: [
        /* @__PURE__ */ jsx("h2", { children: t }),
        /* @__PURE__ */ jsx("p", { children: FOOD.itemText })
      ] })
    ] }, t)) }) }) }),
    /* @__PURE__ */ jsx(CtaBand, {})
  ] });
}
function Features() {
  const ids = useMemo(() => FEATURES.modules.map((m2) => m2.id), []);
  const active = useScrollSpy(ids);
  return /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsx(PageHero, { title: FEATURES.title, text: FEATURES.text, className: "is-centered" }),
    /* @__PURE__ */ jsx("div", { className: "subnav-wrap", children: /* @__PURE__ */ jsx("nav", { className: "subnav", "aria-label": "Feature modules", children: /* @__PURE__ */ jsx("ul", { className: "container", children: FEATURES.modules.map((m2) => /* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsx("a", { href: `#${m2.id}`, className: active === m2.id ? "is-active" : "", "aria-current": active === m2.id ? "location" : void 0, children: m2.label }) }, m2.id)) }) }) }),
    /* @__PURE__ */ jsx("div", { className: "container features-list", children: FEATURES.modules.map((m2, n) => /* @__PURE__ */ jsxs("section", { id: m2.id, className: `fmod ${n % 2 ? "is-flip" : ""}`, "aria-labelledby": `${m2.id}-t`, children: [
      m2.alias.map((a) => /* @__PURE__ */ jsx("span", { id: a, className: "anchor-alias" }, a)),
      /* @__PURE__ */ jsxs(Reveal, { className: "fmod-copy", children: [
        /* @__PURE__ */ jsxs("span", { className: "kicker-chip", children: [
          /* @__PURE__ */ jsx(ModuleIcon, { name: m2.icon, size: 16 }),
          m2.label
        ] }),
        /* @__PURE__ */ jsx("h2", { id: `${m2.id}-t`, children: m2.title }),
        /* @__PURE__ */ jsx("p", { className: "tagline", children: m2.tagline }),
        /* @__PURE__ */ jsx("ul", { className: "fmod-items", children: m2.items.map((it) => /* @__PURE__ */ jsxs("li", { children: [
          /* @__PURE__ */ jsx("span", { className: "tick", children: /* @__PURE__ */ jsx(CheckIcon, { size: 12 }) }),
          /* @__PURE__ */ jsxs("div", { children: [
            /* @__PURE__ */ jsx("h3", { children: it.t }),
            /* @__PURE__ */ jsx("p", { children: it.d })
          ] })
        ] }, it.t)) })
      ] }),
      /* @__PURE__ */ jsx(Reveal, { delay: 120, className: "fmod-media", children: /* @__PURE__ */ jsx(Tilt, { max: 4, children: /* @__PURE__ */ jsx("div", { className: "media-frame", children: /* @__PURE__ */ jsx(Picture, { name: m2.img, alt: m2.imgAlt, priority: n === 0, sizes: "(min-width: 1024px) 520px, 92vw" }) }) }) })
    ] }, m2.id)) }),
    /* @__PURE__ */ jsx(
      CtaBand,
      {
        title: FEATURES.ctaTitle,
        text: FEATURES.ctaText,
        primary: { label: FEATURES.ctaDemo, to: "/book-demo" },
        secondary: { label: FEATURES.ctaPricing, to: "/pricing" }
      }
    )
  ] });
}
const fmt = (v) => v === null ? PRICING.unlimited : v.toLocaleString("en-US");
function Faq() {
  const [open, setOpen] = useState(null);
  return /* @__PURE__ */ jsx("ul", { className: "faq", children: PRICING.faq.map((f, n) => {
    const isOpen = open === n;
    return /* @__PURE__ */ jsxs("li", { className: `faq-item ${isOpen ? "is-open" : ""}`, children: [
      /* @__PURE__ */ jsx("h3", { children: /* @__PURE__ */ jsxs("button", { type: "button", "aria-expanded": isOpen, "aria-controls": `faq-p-${n}`, id: `faq-b-${n}`, onClick: () => setOpen(isOpen ? null : n), children: [
        /* @__PURE__ */ jsx("span", { children: f.q }),
        /* @__PURE__ */ jsx(ChevronDown, { size: 20, "aria-hidden": "true" })
      ] }) }),
      /* @__PURE__ */ jsx("div", { className: "faq-panel", id: `faq-p-${n}`, role: "region", "aria-labelledby": `faq-b-${n}`, "aria-hidden": !isOpen, children: /* @__PURE__ */ jsx("div", { children: /* @__PURE__ */ jsx("p", { children: f.a }) }) })
    ] }, f.q);
  }) });
}
function Pricing() {
  const plans = usePlans();
  const [billing, setBilling] = useState("monthly");
  const [starter, growth, enterprise] = plans;
  return /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsx(PageHero, { title: PRICING.title, text: PRICING.text, className: "is-centered", children: /* @__PURE__ */ jsxs("div", { className: `toggle ${billing === "annual" ? "is-annual" : ""}`, role: "group", "aria-label": "Billing period", children: [
      /* @__PURE__ */ jsx("span", { className: "toggle-thumb", "aria-hidden": "true" }),
      /* @__PURE__ */ jsx("button", { type: "button", "aria-pressed": billing === "monthly", onClick: () => setBilling("monthly"), children: PRICING.monthly }),
      /* @__PURE__ */ jsx("button", { type: "button", "aria-pressed": billing === "annual", onClick: () => setBilling("annual"), children: PRICING.annual })
    ] }) }),
    /* @__PURE__ */ jsx("section", { className: "section pricing-top", children: /* @__PURE__ */ jsx("div", { className: "container", children: /* @__PURE__ */ jsx(PlanCards, { plans, showContact: true, headingLevel: 2 }) }) }),
    /* @__PURE__ */ jsx("section", { className: "section section-soft", "aria-labelledby": "compare-title", children: /* @__PURE__ */ jsxs("div", { className: "container container-mid", children: [
      /* @__PURE__ */ jsx(Reveal, { children: /* @__PURE__ */ jsx("h2", { id: "compare-title", className: "display-sm", children: PRICING.comparisonTitle }) }),
      /* @__PURE__ */ jsx(Reveal, { className: "table-card", children: /* @__PURE__ */ jsxs("table", { className: "compare", children: [
        /* @__PURE__ */ jsx("caption", { className: "sr-only", children: PRICING.comparisonTitle }),
        /* @__PURE__ */ jsx("thead", { children: /* @__PURE__ */ jsxs("tr", { children: [
          /* @__PURE__ */ jsx("th", { scope: "col", children: PRICING.featureCol }),
          plans.map((p) => /* @__PURE__ */ jsx("th", { scope: "col", className: p.highlighted ? "is-featured" : "", children: p.name }, p.id))
        ] }) }),
        /* @__PURE__ */ jsxs("tbody", { children: [
          /* @__PURE__ */ jsx("tr", { className: "group", children: /* @__PURE__ */ jsx("th", { scope: "rowgroup", colSpan: 4, children: PRICING.limitsHeading }) }),
          PRICING.limitRows.map((r) => /* @__PURE__ */ jsxs("tr", { children: [
            /* @__PURE__ */ jsx("th", { scope: "row", children: r.label }),
            /* @__PURE__ */ jsx("td", { children: fmt(starter.limits[r.key]) }),
            /* @__PURE__ */ jsx("td", { className: "is-featured", children: fmt(growth.limits[r.key]) }),
            /* @__PURE__ */ jsx("td", { children: fmt(enterprise.limits[r.key]) })
          ] }, r.key)),
          /* @__PURE__ */ jsx("tr", { className: "group", children: /* @__PURE__ */ jsx("th", { scope: "rowgroup", colSpan: 4, children: PRICING.featuresHeading }) }),
          PRICING.featureRows.map((r) => /* @__PURE__ */ jsxs("tr", { children: [
            /* @__PURE__ */ jsx("th", { scope: "row", children: r.label }),
            [r.starter, r.growth, r.enterprise].map((on, n) => /* @__PURE__ */ jsx("td", { className: n === 1 ? "is-featured" : "", children: on ? /* @__PURE__ */ jsxs("span", { className: "yes", children: [
              /* @__PURE__ */ jsx(CheckIcon, { size: 16 }),
              /* @__PURE__ */ jsx("span", { className: "sr-only", children: "Included" })
            ] }) : /* @__PURE__ */ jsxs("span", { className: "no", children: [
              /* @__PURE__ */ jsx(DashIcon, {}),
              /* @__PURE__ */ jsx("span", { className: "sr-only", children: "Not included" })
            ] }) }, n))
          ] }, r.label))
        ] })
      ] }) })
    ] }) }),
    /* @__PURE__ */ jsx("section", { className: "section", id: "faq", "aria-labelledby": "faq-title", children: /* @__PURE__ */ jsxs("div", { className: "container container-narrow", children: [
      /* @__PURE__ */ jsx(Reveal, { children: /* @__PURE__ */ jsx("h2", { id: "faq-title", className: "display-sm center-text", children: PRICING.faqTitle }) }),
      /* @__PURE__ */ jsx(Reveal, { children: /* @__PURE__ */ jsx(Faq, {}) })
    ] }) }),
    /* @__PURE__ */ jsx(CtaBand, {})
  ] });
}
const ICONS = [Compass, Lightbulb, ShieldCheck];
function About() {
  return /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsx(
      PageHero,
      {
        title: ABOUT.title,
        text: ABOUT.intro,
        aside: /* @__PURE__ */ jsx(Tilt, { max: 4, children: /* @__PURE__ */ jsx("div", { className: "media-frame", children: /* @__PURE__ */ jsx(Picture, { name: "warehouse", alt: ABOUT.imageAlt, priority: true, sizes: "(min-width: 1024px) 520px, 92vw" }) }) })
      }
    ),
    /* @__PURE__ */ jsx("section", { className: "section", children: /* @__PURE__ */ jsx("div", { className: "container about-rows", children: ABOUT.sections.map((s, n) => {
      const Icon2 = ICONS[n];
      return /* @__PURE__ */ jsxs(Reveal, { as: "section", id: s.id, className: `about-row ${s.id === "security" ? "is-dark" : ""}`, children: [
        /* @__PURE__ */ jsxs("div", { className: "about-head", children: [
          /* @__PURE__ */ jsx("span", { className: "icon-chip", children: /* @__PURE__ */ jsx(Icon2, { size: 22, strokeWidth: 1.6, "aria-hidden": "true" }) }),
          /* @__PURE__ */ jsx("h2", { children: s.title })
        ] }),
        /* @__PURE__ */ jsx("p", { children: s.text })
      ] }, s.id);
    }) }) }),
    /* @__PURE__ */ jsx(CtaBand, {})
  ] });
}
const isEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim());
function useFormState(initial2, validate) {
  const [values, setValues] = useState(initial2);
  const [touched, setTouched] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const errors = validate(values);
  const visible = (k) => touched[k] || submitted ? errors[k] : void 0;
  const bind = useCallback(
    (k) => ({
      name: k,
      value: values[k],
      onChange: (e) => setValues((s) => ({ ...s, [k]: e.target.value })),
      onBlur: () => setTouched((s) => ({ ...s, [k]: true })),
      error: visible(k)
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [values, touched, submitted]
  );
  const check = () => {
    setSubmitted(true);
    return Object.keys(errors).length === 0;
  };
  const reset = () => {
    setValues(initial2);
    setTouched({});
    setSubmitted(false);
  };
  return { values, bind, check, reset, errors };
}
function Field({ id: id2, label, required, error, children, className = "" }) {
  return /* @__PURE__ */ jsxs("div", { className: `field ${error ? "has-error" : ""} ${className}`, children: [
    /* @__PURE__ */ jsxs("label", { htmlFor: id2, children: [
      label,
      required && /* @__PURE__ */ jsx("span", { className: "req", "aria-hidden": "true", children: " *" })
    ] }),
    children({ "aria-invalid": !!error, "aria-describedby": error ? `${id2}-err` : void 0 }),
    error && /* @__PURE__ */ jsx("p", { className: "field-error", id: `${id2}-err`, role: "alert", children: error })
  ] });
}
function TextField({ id: id2, label, bound, type = "text", placeholder, required, autoComplete, className }) {
  const { error, ...rest } = bound;
  return /* @__PURE__ */ jsx(Field, { id: id2, label, required, error, className, children: (a) => /* @__PURE__ */ jsx("input", { id: id2, type, placeholder, autoComplete, required, ...rest, ...a }) });
}
function TextArea({ id: id2, label, bound, placeholder, rows = 4, className }) {
  const { error, ...rest } = bound;
  return /* @__PURE__ */ jsx(Field, { id: id2, label, error, className, children: (a) => /* @__PURE__ */ jsx("textarea", { id: id2, rows, placeholder, ...rest, ...a }) });
}
function SelectField({ id: id2, label, bound, placeholder, options, className }) {
  const { error, ...rest } = bound;
  return /* @__PURE__ */ jsx(Field, { id: id2, label, error, className, children: (a) => /* @__PURE__ */ jsxs("div", { className: "select-wrap", children: [
    /* @__PURE__ */ jsxs("select", { id: id2, ...rest, ...a, className: rest.value ? "" : "is-placeholder", children: [
      /* @__PURE__ */ jsx("option", { value: "", children: placeholder }),
      options.map((o) => /* @__PURE__ */ jsx("option", { value: o.value, children: o.label }, o.value))
    ] }),
    /* @__PURE__ */ jsx(ChevronDown, { size: 16, "aria-hidden": "true" })
  ] }) });
}
function useSubmit() {
  const busy = useRef(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const run = async (fn) => {
    if (busy.current) return false;
    busy.current = true;
    setLoading(true);
    setError(null);
    try {
      await fn();
      return true;
    } catch (e) {
      setError(e instanceof Error ? e.message : "error");
      return false;
    } finally {
      busy.current = false;
      setLoading(false);
    }
  };
  return { loading, error, setError, run };
}
const initial$1 = { name: "", email: "", phone: "", company: "", inquiryType: "", message: "" };
function Contact() {
  const [sent, setSent] = useState(false);
  const { loading, error, run } = useSubmit();
  const form = useFormState(initial$1, (v) => {
    const e = {};
    if (v.name.trim().length < 2) e.name = CONTACT_PAGE.errors.name;
    if (!isEmail(v.email)) e.email = CONTACT_PAGE.errors.email;
    if (!v.phone.trim()) e.phone = CONTACT_PAGE.errors.phone;
    if (!v.company.trim()) e.company = CONTACT_PAGE.errors.company;
    if (!v.inquiryType) e.inquiryType = CONTACT_PAGE.errors.inquiryType;
    if (v.message.trim().length < 10) e.message = CONTACT_PAGE.errors.message;
    return e;
  });
  const onSubmit = async (ev) => {
    ev.preventDefault();
    if (!form.check()) {
      document.querySelector(".field.has-error input, .field.has-error select, .field.has-error textarea")?.focus();
      return;
    }
    const ok = await run(() => submitContact(form.values));
    if (ok) {
      setSent(true);
      form.reset();
    }
  };
  return /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsx(PageHero, { title: CONTACT_PAGE.title, text: CONTACT_PAGE.text, className: "is-compact" }),
    /* @__PURE__ */ jsx("section", { className: "section form-section", children: /* @__PURE__ */ jsx("div", { className: "container container-narrow", children: sent ? /* @__PURE__ */ jsxs("div", { className: "form-card success-card", role: "status", children: [
      /* @__PURE__ */ jsx("span", { className: "success-ico", children: /* @__PURE__ */ jsx(Check, { size: 28, strokeWidth: 2.5, "aria-hidden": "true" }) }),
      /* @__PURE__ */ jsx("h2", { children: CONTACT_PAGE.successTitle }),
      /* @__PURE__ */ jsx("p", { children: CONTACT_PAGE.successText }),
      /* @__PURE__ */ jsx(Button, { variant: "outline", onClick: () => setSent(false), children: CONTACT_PAGE.another })
    ] }) : /* @__PURE__ */ jsxs("form", { className: "form-card", onSubmit, noValidate: true, children: [
      /* @__PURE__ */ jsxs("div", { className: "form-grid", children: [
        /* @__PURE__ */ jsx(TextField, { id: "c-name", label: CONTACT_PAGE.fields.name, bound: form.bind("name"), placeholder: CONTACT_PAGE.placeholders.name, autoComplete: "name" }),
        /* @__PURE__ */ jsx(TextField, { id: "c-email", label: CONTACT_PAGE.fields.email, type: "email", bound: form.bind("email"), placeholder: CONTACT_PAGE.placeholders.email, autoComplete: "email" }),
        /* @__PURE__ */ jsx(TextField, { id: "c-phone", label: CONTACT_PAGE.fields.phone, type: "tel", bound: form.bind("phone"), placeholder: CONTACT_PAGE.placeholders.phone, autoComplete: "tel" }),
        /* @__PURE__ */ jsx(TextField, { id: "c-company", label: CONTACT_PAGE.fields.company, bound: form.bind("company"), placeholder: CONTACT_PAGE.placeholders.company, autoComplete: "organization" })
      ] }),
      /* @__PURE__ */ jsx(SelectField, { id: "c-type", label: CONTACT_PAGE.fields.inquiry, bound: form.bind("inquiryType"), placeholder: CONTACT_PAGE.placeholders.inquiry, options: CONTACT_PAGE.inquiryOptions }),
      /* @__PURE__ */ jsx(TextArea, { id: "c-message", label: CONTACT_PAGE.fields.message, bound: form.bind("message"), placeholder: CONTACT_PAGE.placeholders.message, rows: 5 }),
      error && /* @__PURE__ */ jsxs("div", { className: "form-alert", role: "alert", children: [
        /* @__PURE__ */ jsx("strong", { children: CONTACT_PAGE.errorTitle }),
        /* @__PURE__ */ jsx("span", { children: CONTACT_PAGE.errorText })
      ] }),
      /* @__PURE__ */ jsx(Button, { type: "submit", size: "lg", block: true, loading, children: loading ? CONTACT_PAGE.sending : CONTACT_PAGE.submit })
    ] }) }) })
  ] });
}
const FLAG = "df_demo_submitted";
const initial = {
  firstName: "",
  lastName: "",
  email: "",
  phone: "",
  companyName: "",
  businessType: "",
  employees: "",
  currentSoftware: "",
  preferredDate: "",
  mainChallenge: ""
};
const BULLET_ICONS = [Calendar, Users, Warehouse];
function BookDemo() {
  const [done, setDone] = useState(false);
  const [already, setAlready] = useState(false);
  const { loading, error, run } = useSubmit();
  useEffect(() => {
    try {
      if (sessionStorage.getItem(FLAG)) setAlready(true);
    } catch {
    }
  }, []);
  const form = useFormState(initial, (v) => {
    const e = {};
    if (!v.firstName.trim()) e.firstName = DEMO_PAGE.errors.required;
    if (!v.lastName.trim()) e.lastName = DEMO_PAGE.errors.required;
    if (!isEmail(v.email)) e.email = DEMO_PAGE.errors.email;
    if (!v.phone.trim()) e.phone = DEMO_PAGE.errors.required;
    if (!v.companyName.trim()) e.companyName = DEMO_PAGE.errors.required;
    return e;
  });
  const onSubmit = async (ev) => {
    ev.preventDefault();
    if (!form.check()) {
      document.querySelector(".field.has-error input")?.focus();
      return;
    }
    const payload = { ...form.values, warehouses: "", productCount: "", preferredTime: "", notes: "" };
    const ok = await run(() => submitDemoRequest(payload));
    if (ok) {
      try {
        sessionStorage.setItem(FLAG, "1");
      } catch {
      }
      setDone(true);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };
  const errMsg = error === "network" ? DEMO_PAGE.errorFallback : error && error !== "error" ? error : DEMO_PAGE.errorFallback;
  return /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsx(PageHero, { dark: true, title: DEMO_PAGE.title, text: DEMO_PAGE.text, className: "is-compact" }),
    /* @__PURE__ */ jsx("section", { className: "section section-soft form-section", children: /* @__PURE__ */ jsx("div", { className: "container", children: already && !done ? /* @__PURE__ */ jsxs("div", { className: "form-card success-card is-info", role: "status", children: [
      /* @__PURE__ */ jsx("span", { className: "success-ico", children: /* @__PURE__ */ jsx(Check, { size: 28, strokeWidth: 2.5, "aria-hidden": "true" }) }),
      /* @__PURE__ */ jsx("h2", { children: DEMO_PAGE.alreadyTitle }),
      /* @__PURE__ */ jsx("p", { children: DEMO_PAGE.alreadyText }),
      /* @__PURE__ */ jsxs("p", { className: "muted-sm", children: [
        DEMO_PAGE.alreadyContact,
        " ",
        /* @__PURE__ */ jsx(Link, { to: "/contact", children: DEMO_PAGE.alreadyLink })
      ] })
    ] }) : done ? /* @__PURE__ */ jsxs("div", { className: "form-card success-card", role: "status", children: [
      /* @__PURE__ */ jsx("span", { className: "success-ico big", children: /* @__PURE__ */ jsx(Check, { size: 34, strokeWidth: 2.5, "aria-hidden": "true" }) }),
      /* @__PURE__ */ jsx("h2", { children: DEMO_PAGE.successTitle }),
      /* @__PURE__ */ jsx("p", { className: "lead-sm", children: DEMO_PAGE.successText }),
      /* @__PURE__ */ jsx(Link, { to: "/", className: "link-arrow", children: DEMO_PAGE.back })
    ] }) : /* @__PURE__ */ jsxs("div", { className: "demo-layout", children: [
      /* @__PURE__ */ jsxs(Reveal, { className: "demo-aside", children: [
        /* @__PURE__ */ jsx("h2", { children: DEMO_PAGE.expectTitle }),
        /* @__PURE__ */ jsx("p", { className: "muted", children: DEMO_PAGE.expectText }),
        /* @__PURE__ */ jsx("ul", { className: "expect-list", children: DEMO_PAGE.bullets.map((b, n) => {
          const Icon2 = BULLET_ICONS[n];
          return /* @__PURE__ */ jsxs("li", { children: [
            /* @__PURE__ */ jsx("span", { className: "icon-chip sm", children: /* @__PURE__ */ jsx(Icon2, { size: 16, "aria-hidden": "true" }) }),
            /* @__PURE__ */ jsx("span", { children: b })
          ] }, b);
        }) }),
        /* @__PURE__ */ jsxs("div", { className: "direct-card", children: [
          /* @__PURE__ */ jsx("p", { className: "kicker", children: DEMO_PAGE.directTitle }),
          /* @__PURE__ */ jsxs("a", { href: `mailto:${CONTACT.email}`, children: [
            /* @__PURE__ */ jsx(Mail, { size: 16, "aria-hidden": "true" }),
            CONTACT.email
          ] }),
          /* @__PURE__ */ jsxs("a", { href: CONTACT.phoneHref, children: [
            /* @__PURE__ */ jsx(Phone, { size: 16, "aria-hidden": "true" }),
            CONTACT.phone
          ] })
        ] })
      ] }),
      /* @__PURE__ */ jsxs(Reveal, { delay: 100, className: "form-card", children: [
        /* @__PURE__ */ jsx("h3", { className: "form-title", children: DEMO_PAGE.formTitle }),
        /* @__PURE__ */ jsxs("form", { onSubmit, noValidate: true, children: [
          /* @__PURE__ */ jsxs("div", { className: "form-grid", children: [
            /* @__PURE__ */ jsx(TextField, { id: "d-first", required: true, label: DEMO_PAGE.labels.firstName, bound: form.bind("firstName"), placeholder: DEMO_PAGE.placeholders.firstName, autoComplete: "given-name" }),
            /* @__PURE__ */ jsx(TextField, { id: "d-last", required: true, label: DEMO_PAGE.labels.lastName, bound: form.bind("lastName"), placeholder: DEMO_PAGE.placeholders.lastName, autoComplete: "family-name" }),
            /* @__PURE__ */ jsx(TextField, { id: "d-email", required: true, label: DEMO_PAGE.labels.email, type: "email", bound: form.bind("email"), placeholder: DEMO_PAGE.placeholders.email, autoComplete: "email" }),
            /* @__PURE__ */ jsx(TextField, { id: "d-phone", required: true, label: DEMO_PAGE.labels.phone, type: "tel", bound: form.bind("phone"), placeholder: DEMO_PAGE.placeholders.phone, autoComplete: "tel" })
          ] }),
          /* @__PURE__ */ jsx(TextField, { id: "d-company", required: true, label: DEMO_PAGE.labels.companyName, bound: form.bind("companyName"), placeholder: DEMO_PAGE.placeholders.companyName, autoComplete: "organization" }),
          /* @__PURE__ */ jsxs("fieldset", { className: "optional", children: [
            /* @__PURE__ */ jsx("legend", { children: DEMO_PAGE.optionalTitle }),
            /* @__PURE__ */ jsxs("div", { className: "form-grid", children: [
              /* @__PURE__ */ jsx(
                SelectField,
                {
                  id: "d-biz",
                  label: DEMO_PAGE.labels.businessType,
                  bound: form.bind("businessType"),
                  placeholder: DEMO_PAGE.placeholders.businessType,
                  options: DEMO_PAGE.businessTypes.map((b) => ({ value: b, label: b }))
                }
              ),
              /* @__PURE__ */ jsx(
                SelectField,
                {
                  id: "d-team",
                  label: DEMO_PAGE.labels.employees,
                  bound: form.bind("employees"),
                  placeholder: DEMO_PAGE.placeholders.employees,
                  options: DEMO_PAGE.teamSizes.map((t, n) => ({ value: DEMO_PAGE.teamSizeValues[n], label: t }))
                }
              ),
              /* @__PURE__ */ jsx(TextField, { id: "d-soft", label: DEMO_PAGE.labels.currentSoftware, bound: form.bind("currentSoftware"), placeholder: DEMO_PAGE.placeholders.currentSoftware }),
              /* @__PURE__ */ jsx(TextField, { id: "d-date", label: DEMO_PAGE.labels.preferredDate, type: "date", bound: form.bind("preferredDate") })
            ] }),
            /* @__PURE__ */ jsx(TextArea, { id: "d-challenge", label: DEMO_PAGE.labels.mainChallenge, bound: form.bind("mainChallenge"), placeholder: DEMO_PAGE.placeholders.mainChallenge, rows: 3 })
          ] }),
          error && /* @__PURE__ */ jsxs("div", { className: "form-alert", role: "alert", children: [
            /* @__PURE__ */ jsx("strong", { children: DEMO_PAGE.errorTitle }),
            /* @__PURE__ */ jsx("span", { children: errMsg })
          ] }),
          /* @__PURE__ */ jsx(Button, { type: "submit", size: "lg", block: true, loading, children: loading ? DEMO_PAGE.sending : DEMO_PAGE.submit }),
          /* @__PURE__ */ jsx("p", { className: "form-note", children: DEMO_PAGE.privacyNote })
        ] })
      ] })
    ] }) }) })
  ] });
}
function StartTrial() {
  useEffect(() => {
    window.location.replace("/user/register");
  }, []);
  return /* @__PURE__ */ jsx("section", { className: "redirect-screen", children: /* @__PURE__ */ jsxs("div", { className: "container container-narrow center", children: [
    /* @__PURE__ */ jsx(Logo, {}),
    /* @__PURE__ */ jsx("h1", { className: "sr-only", children: TRIAL_PAGE.title }),
    /* @__PURE__ */ jsxs("div", { className: "redirect-card", role: "status", children: [
      /* @__PURE__ */ jsx("span", { className: "spinner lg", "aria-hidden": "true" }),
      /* @__PURE__ */ jsx("a", { href: "/user/register", children: TRIAL_PAGE.redirecting })
    ] })
  ] }) });
}
const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
function Legal({ kind }) {
  const doc = LEGAL[kind];
  return /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsx(PageHero, { title: doc.title, text: LEGAL.updated, className: "is-compact is-centered" }),
    /* @__PURE__ */ jsx("section", { className: "section", children: /* @__PURE__ */ jsxs("div", { className: "container legal", children: [
      /* @__PURE__ */ jsx("nav", { className: "side-nav legal-toc", "aria-label": "On this page", children: /* @__PURE__ */ jsx("ol", { children: doc.sections.map((s) => /* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsx("a", { href: `#${slug(s.h)}`, children: s.h }) }, s.h)) }) }),
      /* @__PURE__ */ jsxs("div", { className: "legal-body", children: [
        /* @__PURE__ */ jsx("p", { className: "callout", role: "note", children: LEGAL.disclaimer }),
        doc.sections.map((s) => /* @__PURE__ */ jsxs(Reveal, { as: "section", id: slug(s.h), className: "legal-sec", children: [
          /* @__PURE__ */ jsx("h2", { children: s.h }),
          /* @__PURE__ */ jsx("p", { children: s.p })
        ] }, s.h))
      ] })
    ] }) })
  ] });
}
function NotFound() {
  const links = [NAV.product, NAV.solutions, NAV.features, NAV.pricing, NAV.about, NAV.contact];
  return /* @__PURE__ */ jsxs("section", { className: "nf", children: [
    /* @__PURE__ */ jsx("div", { className: "hero-grid-bg", "aria-hidden": "true" }),
    /* @__PURE__ */ jsx(WaveField, { className: "nf-wave" }),
    /* @__PURE__ */ jsxs("div", { className: "container nf-inner", children: [
      /* @__PURE__ */ jsx("p", { className: "nf-code enter", style: { "--i": 0 }, "aria-hidden": "true", children: "404" }),
      /* @__PURE__ */ jsx("h1", { className: "enter", style: { "--i": 1 }, children: NOT_FOUND.title }),
      /* @__PURE__ */ jsx("p", { className: "lead enter", style: { "--i": 2 }, children: NOT_FOUND.text }),
      /* @__PURE__ */ jsx("div", { className: "btn-row enter", style: { "--i": 3 }, children: /* @__PURE__ */ jsx(Button, { to: "/", size: "lg", arrow: true, children: NOT_FOUND.home }) }),
      /* @__PURE__ */ jsxs("nav", { className: "nf-links enter", style: { "--i": 4 }, "aria-label": NOT_FOUND.suggestionsTitle, children: [
        /* @__PURE__ */ jsx("h2", { children: NOT_FOUND.suggestionsTitle }),
        /* @__PURE__ */ jsx("ul", { children: links.map((l) => /* @__PURE__ */ jsx("li", { children: /* @__PURE__ */ jsxs(Link, { to: l.to, children: [
          l.label,
          /* @__PURE__ */ jsx(ArrowUpRight, { size: 14, "aria-hidden": "true" })
        ] }) }, l.label)) })
      ] })
    ] })
  ] });
}
function App() {
  return /* @__PURE__ */ jsx(LazyMotion, { features: domAnimation, strict: true, children: /* @__PURE__ */ jsx(MotionConfig, { reducedMotion: "user", children: /* @__PURE__ */ jsx(Layout, { children: /* @__PURE__ */ jsxs(Routes, { children: [
    /* @__PURE__ */ jsx(Route, { path: "/", element: /* @__PURE__ */ jsx(Home, {}) }),
    /* @__PURE__ */ jsx(Route, { path: "/product", element: /* @__PURE__ */ jsx(Product, {}) }),
    /* @__PURE__ */ jsx(Route, { path: "/solutions", element: /* @__PURE__ */ jsx(Solutions, {}) }),
    /* @__PURE__ */ jsx(Route, { path: "/solutions/food-distributors", element: /* @__PURE__ */ jsx(FoodDistributors, {}) }),
    /* @__PURE__ */ jsx(Route, { path: "/features", element: /* @__PURE__ */ jsx(Features, {}) }),
    /* @__PURE__ */ jsx(Route, { path: "/pricing", element: /* @__PURE__ */ jsx(Pricing, {}) }),
    /* @__PURE__ */ jsx(Route, { path: "/about", element: /* @__PURE__ */ jsx(About, {}) }),
    /* @__PURE__ */ jsx(Route, { path: "/contact", element: /* @__PURE__ */ jsx(Contact, {}) }),
    /* @__PURE__ */ jsx(Route, { path: "/book-demo", element: /* @__PURE__ */ jsx(BookDemo, {}) }),
    /* @__PURE__ */ jsx(Route, { path: "/start-free-trial", element: /* @__PURE__ */ jsx(StartTrial, {}) }),
    /* @__PURE__ */ jsx(Route, { path: "/privacy", element: /* @__PURE__ */ jsx(Legal, { kind: "privacy" }) }),
    /* @__PURE__ */ jsx(Route, { path: "/terms", element: /* @__PURE__ */ jsx(Legal, { kind: "terms" }) }),
    /* @__PURE__ */ jsx(Route, { path: "*", element: /* @__PURE__ */ jsx(NotFound, {}) })
  ] }) }) }) });
}
function render(url) {
  const html = renderToString(
    /* @__PURE__ */ jsx(StaticRouter, { location: url, children: /* @__PURE__ */ jsx(App, {}) })
  );
  return { html, head: renderHead(metaFor(url)) };
}
export {
  NOT_FOUND_META,
  ROUTES,
  SITE_URL,
  render,
  renderHead
};
