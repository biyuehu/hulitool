// 雨丝 Wet Denier Lab — UI DOM 工具与 URL 分享哈希序列化 (UI Helpers & Hash Serialization)
import {
  BACKDROP_COLORS_CONFIG,
  BACKDROP_COLORS_LIST,
  createOutfitConfig,
  NAV_TABS_CONFIG,
  OUTFIT_PRESETS_LIST,
  type OutfitConfig,
  POSE_NAMES_LIST,
  POSE_PRESETS_CONFIG,
  SCENE_NAMES_LIST,
  SCENE_PRESETS_CONFIG,
  SOCK_COLORS_CONFIG,
  SOCK_COLORS_LIST,
  SOCK_CUFFS_CONFIG,
  SOCK_CUFFS_LIST,
  SOCK_DENIERS_LIST,
  SOCK_LENGTHS_CONFIG,
  SOCK_LENGTHS_LIST,
  SOCK_MATERIALS_CONFIG,
  SOCK_MATERIALS_LIST,
  SOCK_MOTIFS_CONFIG,
  SOCK_MOTIFS_LIST,
  SOCK_PATTERNS_CONFIG,
  SOCK_PATTERNS_LIST,
  WET_COLOR_TRANSITION_OPTIONS,
} from './constants'

export type AccordionItem =
  | [string, string, Record<string, string | number | boolean | undefined>?]
  | [string, string]
  | readonly [string, string]
  | readonly string[]
  | string[]

export interface ColorSwatchResult {
  box: HTMLDivElement
  canvases: HTMLCanvasElement[]
}

export interface WardrobeUIController {
  solo(): boolean
  tabShown?: (tab: string) => void
  spec(): OutfitConfig
  poseName(): string
  targetLeg(): number
  random(): void
  share(): void
  pose(name: string): void
  preset(index: number): void
  target(legIndex: number): void
  wear(patch: Partial<OutfitConfig>): void
  preview?: (presetIndex: number | null) => void
}

export interface WardrobeUIHandle {
  sync: () => void
  showTab: (tab: string) => void
  presetCanvases: HTMLCanvasElement[]
  readonly tab: string
}

export interface SceneUIController {
  sceneName(): string
  backdropName(): string
  scene(name: string): void
  backdrop(color: string): void
}

export interface SceneUIHandle {
  sync: () => void
  canvases: Record<string, HTMLCanvasElement>
}

export interface LookSpecification {
  pose?: string
  scene?: string
  backdrop?: string
  legs: OutfitConfig[]
}

function createDOMElement<K extends keyof HTMLElementTagNameMap>(
  tagName: K,
  attrs?: Record<string, string | number | boolean | undefined>,
  children?: (Node | string)[],
): HTMLElementTagNameMap[K]
function createDOMElement(
  tagName: string,
  attrs?: Record<string, string | number | boolean | undefined>,
  children?: (Node | string)[],
): HTMLElement
function createDOMElement(
  tagName: string,
  attrs: Record<string, string | number | boolean | undefined> = {},
  children: (Node | string)[] = [],
): HTMLElement {
  const el = document.createElement(tagName)
  for (const [key, val] of Object.entries(attrs)) {
    if (val === undefined) {
      continue
    }
    if (key === 'text') {
      el.textContent = String(val)
    } else if (key === 'class') {
      el.className = String(val)
    } else {
      el.setAttribute(key, String(val))
    }
  }
  for (const child of children) {
    el.append(child)
  }
  return el
}

const createAccordionSection = (key: string, items: AccordionItem[], extraClass = ''): HTMLDivElement =>
  createDOMElement(
    'div',
    {
      class: `chips ${extraClass}`,
      'data-key': key,
    },
    items.map((item) => {
      const val = item[0] as string
      const text = item[1] as string
      const attrs = (typeof item[2] === 'object' && item[2] !== null ? item[2] : {}) as Record<
        string,
        string | number | boolean | undefined
      >
      return createDOMElement('button', {
        'data-v': val,
        text,
        ...attrs,
      })
    }),
  )

const createFormRow = (label: string, content: HTMLElement): HTMLDivElement =>
  createDOMElement(
    'div',
    {
      class: 'row',
    },
    [
      createDOMElement('span', {
        class: 'label',
        text: label,
      }),
      content,
    ],
  )

function createColorSwatchButton(key: string, items: [string, string][]): ColorSwatchResult {
  const canvases: HTMLCanvasElement[] = []
  return {
    box: createDOMElement(
      'div',
      {
        class: 'cards',
        'data-key': key,
      },
      items.map(([val, label]) => {
        const canvas = createDOMElement('canvas', {
          width: 180,
          height: 240,
          'aria-hidden': 'true',
        })
        canvases.push(canvas)
        return createDOMElement(
          'button',
          {
            class: 'card',
            'data-v': val,
          },
          [
            canvas,
            createDOMElement('span', {
              text: label,
            }),
          ],
        )
      }),
    ),
    canvases,
  }
}

const createCustomColorInput = (title: string): HTMLLabelElement =>
  createDOMElement(
    'label',
    {
      class: 'swatch custom',
      title,
      'aria-label': title,
    },
    [
      createDOMElement('input', {
        type: 'color',
        value: '#7fb9c9',
      }),
    ],
  )

function createRangeSlider(container: HTMLElement, controller: WardrobeUIController): WardrobeUIHandle {
  container.textContent = ''
  const tabsBar = createDOMElement(
    'div',
    {
      class: 'tabs',
      role: 'tablist',
      'aria-label': '衣橱分类',
    },
    NAV_TABS_CONFIG.map(([tabKey, tabLabel], index) =>
      createDOMElement('button', {
        role: 'tab',
        'data-tab': tabKey,
        'aria-selected': String(index === 0),
        text: tabLabel,
      }),
    ),
  )
  const hintEl = createDOMElement('p', {
    class: 'pane-hint',
  })
  const customColorInput = createCustomColorInput('自选颜色')
  const colorAccordion = createAccordionSection(
    'color',
    SOCK_COLORS_LIST.map((colorKey) => [
      colorKey,
      '',
      {
        class: 'swatch',
        style: `--c:${SOCK_COLORS_CONFIG[colorKey].dye}`,
        'aria-label': SOCK_COLORS_CONFIG[colorKey].label,
        title: SOCK_COLORS_CONFIG[colorKey].label,
      },
    ]),
    'swatches',
  )
  colorAccordion.append(customColorInput)
  const presetSwatch = createColorSwatchButton(
    'preset',
    OUTFIT_PRESETS_LIST.map((preset, index) => [String(index), preset.name]),
  )
  const paneContentMap: Record<string, HTMLElement[]> = {
    pose: [
      createAccordionSection(
        'pose',
        POSE_NAMES_LIST.map((name) => [name, POSE_PRESETS_CONFIG[name].label]),
      ),
      createDOMElement('p', {
        class: 'pane-hint keys',
        text: '键盘数字键 1 到 7 也能换姿势。',
      }),
    ],

    preset: [presetSwatch.box],
    style: [
      createFormRow(
        '长度',
        createAccordionSection(
          'length',
          SOCK_LENGTHS_LIST.map((len) => [len, SOCK_LENGTHS_CONFIG[len].label]),
        ),
      ),
      createFormRow(
        '袜口',
        createAccordionSection(
          'cuff',
          SOCK_CUFFS_LIST.map((cuff) => [cuff, SOCK_CUFFS_CONFIG[cuff].label]),
        ),
      ),
      createFormRow(
        '吊带',
        createAccordionSection('garter', [
          ['0', '不要'],
          ['1', '要（大腿袜）'],
        ]),
      ),
    ],

    color: [colorAccordion],
    material: [
      createFormRow(
        '材质',
        createAccordionSection(
          'material',
          SOCK_MATERIALS_LIST.map((mat) => [mat, SOCK_MATERIALS_CONFIG[mat].label]),
        ),
      ),
      createFormRow(
        '厚度',
        createAccordionSection(
          'denier',
          SOCK_DENIERS_LIST.map((den) => [String(den), `${den}D`]),
        ),
      ),
      hintEl,
    ],

    pattern: [
      createAccordionSection(
        'pattern',
        SOCK_PATTERNS_LIST.map((pat) => [pat, SOCK_PATTERNS_CONFIG[pat].label]),
      ),
    ],

    fun: [
      createFormRow(
        '显形',
        createAccordionSection(
          'secret',
          SOCK_MOTIFS_LIST.map((motif) => [motif, motif === 'none' ? '无' : `藏${SOCK_MOTIFS_CONFIG[motif].label}`]),
        ),
      ),
      createFormRow('变色', createAccordionSection('wetColor', WET_COLOR_TRANSITION_OPTIONS)),
      createDOMElement('p', {
        class: 'pane-hint',
        text: '平时看不出来，泼上水才显出来。选好以后往腿上泼水试试。',
      }),
    ],
  }
  const panesContainer = createDOMElement(
    'div',
    {
      class: 'panes',
    },
    NAV_TABS_CONFIG.map(([paneKey], index) => {
      const paneEl = createDOMElement(
        'div',
        {
          class: 'pane',
          'data-pane': paneKey,
          role: 'tabpanel',
        },
        paneContentMap[paneKey] ?? [],
      )
      paneEl.hidden = index !== 0
      return paneEl
    }),
  )
  const targetSegment = createDOMElement(
    'div',
    {
      class: 'seg',
      'data-key': 'target',
      role: 'radiogroup',
      'aria-label': '穿在哪条腿上',
    },
    [
      ['-1', '双腿'],
      ['0', '左腿'],
      ['1', '右腿'],
    ].map(([val, label]) =>
      createDOMElement('button', {
        'data-v': val,
        role: 'radio',
        text: label,
      }),
    ),
  )
  const randomBtn = createDOMElement('button', {
    id: 'randomBtn',
    class: 'pill',
    text: '随机一双',
  })
  const shareBtn = createDOMElement('button', {
    id: 'shareBtn',
    class: 'pill',
    text: '复制链接',
    title: '把这一双连同姿势和场景生成一个链接',
  })
  const footContainer = createDOMElement(
    'div',
    {
      class: 'sheet-foot',
    },
    [
      targetSegment,
      createDOMElement(
        'div',
        {
          class: 'foot-actions',
        },
        [randomBtn, shareBtn],
      ),
    ],
  )
  container.append(tabsBar, panesContainer, footContainer)
  let activeTab = NAV_TABS_CONFIG[0][0]

  function showTab(targetTab: string) {
    activeTab = targetTab
    for (const child of Array.from(tabsBar.children)) {
      const tabBtn = child as HTMLElement
      tabBtn.setAttribute('aria-selected', String(tabBtn.dataset.tab === targetTab))
    }
    for (const child of Array.from(panesContainer.children)) {
      const paneEl = child as HTMLElement
      paneEl.hidden = paneEl.dataset.pane !== targetTab
    }
    footContainer.classList.toggle('no-target', targetTab === 'pose' || controller.solo())
    const selectedTab = tabsBar.querySelector('[aria-selected="true"]')
    if (selectedTab && 'scrollIntoView' in selectedTab) {
      ;(selectedTab as HTMLElement).scrollIntoView({
        block: 'nearest',
        inline: 'nearest',
      })
    }
    if (controller.tabShown) {
      controller.tabShown(targetTab)
    }
  }

  tabsBar.addEventListener('click', (event: MouseEvent) => {
    const target = event.target as HTMLElement | null
    const tabBtn = target?.closest('button')
    if (tabBtn?.dataset.tab) {
      showTab(tabBtn.dataset.tab)
    }
  })

  function syncUI() {
    const spec = controller.spec()
    const valueMap: Record<string, string> = {
      pose: controller.poseName(),
      length: spec.length,
      cuff: spec.cuff,
      garter: spec.garter ? '1' : '0',
      color: spec.color,
      material: spec.material,
      denier: String(spec.denier),
      pattern: spec.pattern,
      secret: spec.secret ?? '',
      wetColor: spec.wetColor || '',
      target: String(controller.solo() ? -1 : controller.targetLeg()),
    }
    for (const keyEl of container.querySelectorAll<HTMLElement>('[data-key]')) {
      const key = keyEl.dataset.key
      const expectedVal = key ? valueMap[key] : undefined
      for (const btn of keyEl.querySelectorAll<HTMLButtonElement>('button')) {
        const matched = expectedVal !== undefined && btn.dataset.v === expectedVal
        btn.classList.toggle('on', matched)
        if (btn.getAttribute('role') === 'radio') {
          btn.setAttribute('aria-checked', String(matched))
        }
      }
    }
    footContainer.classList.toggle('no-target', activeTab === 'pose' || controller.solo())
    customColorInput.classList.toggle('on', !SOCK_COLORS_CONFIG[spec.color])
    if (!SOCK_COLORS_CONFIG[spec.color]) {
      customColorInput.style.setProperty('--c', spec.color)
    }
    const matConfig = SOCK_MATERIALS_CONFIG[spec.material]
    if (matConfig) {
      hintEl.textContent = `${matConfig.label}：${matConfig.hint}${matConfig.minDenier ? '。这种料子不透，厚度不起作用。' : '。'}`
      panesContainer.querySelector('[data-key="denier"]')?.classList.toggle('idle', (matConfig.minDenier ?? 0) > 0)
    }
    panesContainer.querySelector('[data-key="garter"]')?.classList.toggle('idle', spec.length !== 'thigh')
    panesContainer.querySelector('[data-key="cuff"]')?.classList.toggle('idle', spec.length === 'tights')
  }

  container.addEventListener('click', (event: MouseEvent) => {
    const target = event.target as HTMLElement | null
    const btn = target?.closest('button') as HTMLButtonElement | null
    const group = btn?.closest('[data-key]') as HTMLElement | null
    if (!group || !btn) {
      if (btn === randomBtn) {
        controller.random()
        syncUI()
      } else if (btn === shareBtn) {
        controller.share()
      }
      return
    }
    const key = group.dataset.key
    const val = btn.dataset.v
    if (!key || val === undefined) {
      return
    }
    if (key === 'pose') {
      controller.pose(val)
    } else if (key === 'preset') {
      controller.preset(Number(val))
    } else if (key === 'target') {
      controller.target(Number(val))
    } else if (key === 'denier') {
      controller.wear({
        denier: Number(val),
      })
    } else if (key === 'garter') {
      controller.wear(
        val === '1'
          ? {
              garter: true,
              length: 'thigh',
            }
          : {
              garter: false,
            },
      )
    } else if (key === 'wetColor') {
      controller.wear({
        wetColor: val || null,
      })
    } else {
      controller.wear({
        [key]: val,
      })
    }
    syncUI()
  })

  const customInputEl = customColorInput.querySelector('input')
  customInputEl?.addEventListener('input', (event: Event) => {
    const inputTarget = event.target as HTMLInputElement
    controller.wear({
      color: inputTarget.value,
    })
    syncUI()
  })

  presetSwatch.box.addEventListener('pointerover', (event: PointerEvent) => {
    const target = event.target as HTMLElement | null
    const cardEl = target?.closest('.card') as HTMLElement | null
    if (cardEl && event.pointerType === 'mouse' && controller.preview) {
      controller.preview(Number(cardEl.dataset.v))
    }
  })

  presetSwatch.box.addEventListener('pointerleave', (event: PointerEvent) => {
    if (event.pointerType === 'mouse' && controller.preview) {
      controller.preview(null)
    }
  })

  syncUI()
  return {
    sync: syncUI,
    showTab,
    presetCanvases: presetSwatch.canvases,
    get tab() {
      return activeTab
    },
  }
}

function createRadioPillGroup(container: HTMLElement, controller: SceneUIController): SceneUIHandle {
  container.textContent = ''
  const hintEl = createDOMElement('p', {
    class: 'pane-hint',
  })
  const swatchBtn = createColorSwatchButton(
    'scene',
    SCENE_NAMES_LIST.map((sceneKey) => [sceneKey, SCENE_PRESETS_CONFIG[sceneKey].label]),
  )
  const canvasMap: Record<string, HTMLCanvasElement> = {}
  SCENE_NAMES_LIST.forEach((sceneKey, idx) => {
    canvasMap[sceneKey] = swatchBtn.canvases[idx]
  })
  const customColorInput = createCustomColorInput('自选底色')
  const backdropSection = createAccordionSection(
    'backdrop',
    BACKDROP_COLORS_LIST.map((colorKey) => [
      colorKey,
      '',
      {
        class: 'swatch',
        style: `--c:${BACKDROP_COLORS_CONFIG[colorKey].bottom}`,
        'aria-label': BACKDROP_COLORS_CONFIG[colorKey].label,
        title: BACKDROP_COLORS_CONFIG[colorKey].label,
      },
    ]),
    'swatches',
  )
  backdropSection.append(customColorInput)
  const backdropRow = createFormRow('底色', backdropSection)
  container.append(swatchBtn.box, backdropRow, hintEl)
  const sceneDescriptionMap: Record<string, string> = {
    studio: '影棚：干净的纸背景，底色可以换，适合拍照。',
    bath: '浴室：「细雨」在这里是头顶的花洒，湿地砖会映出腿的倒影。',
    street: '夜雨街头：这里一直下着雨，霓虹的光勾在丝袜上，也映在路面上。',
    pool: '泳池边：太阳底下，水面的波光会晃到腿上。',
  }

  function syncScene() {
    const curScene = controller.sceneName()
    const curBackdrop = controller.backdropName()
    for (const child of Array.from(swatchBtn.box.children)) {
      const btn = child as HTMLElement
      btn.classList.toggle('on', btn.dataset.v === curScene)
    }
    for (const btn of backdropSection.querySelectorAll<HTMLButtonElement>('button')) {
      btn.classList.toggle('on', btn.dataset.v === curBackdrop)
    }
    customColorInput.classList.toggle('on', !BACKDROP_COLORS_CONFIG[curBackdrop])
    if (!BACKDROP_COLORS_CONFIG[curBackdrop]) {
      customColorInput.style.setProperty('--c', curBackdrop)
    }
    backdropRow.hidden = curScene !== 'studio'
    hintEl.textContent = sceneDescriptionMap[curScene] || ''
  }

  container.addEventListener('click', (event: MouseEvent) => {
    const target = event.target as HTMLElement | null
    const btn = target?.closest('button') as HTMLButtonElement | null
    const group = btn?.closest('[data-key]') as HTMLElement | null
    if (group && btn?.dataset.v) {
      if (group.dataset.key === 'scene') {
        controller.scene(btn.dataset.v)
      } else {
        controller.backdrop(btn.dataset.v)
      }
      syncScene()
    }
  })

  const customInputEl = customColorInput.querySelector('input')
  customInputEl?.addEventListener('input', (event: Event) => {
    const inputTarget = event.target as HTMLInputElement
    controller.backdrop(inputTarget.value)
    syncScene()
  })

  syncScene()
  return {
    sync: syncScene,
    canvases: canvasMap,
  }
}

const BASE_APP_URL = ''
const HEX_COLOR_REGEX = /^#[0-9a-f]{6}$/i
const SHORT_HEX_REGEX = /^x[0-9a-f]{6}$/i

const encodeHexForHash = (color: string): string =>
  HEX_COLOR_REGEX.test(color) ? `x${color.slice(1).toLowerCase()}` : color

const decodeHexFromHash = (val: string, colorMap: Record<string, unknown>): string | null =>
  SHORT_HEX_REGEX.test(val) ? `#${val.slice(1).toLowerCase()}` : colorMap[val] ? val : null

const packOutfitToTuple = (outfit: OutfitConfig): string =>
  [
    outfit.length,
    outfit.cuff,
    outfit.garter ? 1 : 0,
    outfit.material,
    outfit.denier,
    outfit.pattern,
    encodeHexForHash(outfit.color),
    outfit.secret,
    outfit.wetColor ? encodeHexForHash(outfit.wetColor) : '-',
  ].join('.')

function unpackOutfitFromTuple(tupleStr: string): OutfitConfig {
  const [len, cuff, garter, mat, den, pat, col, secret, wetCol] = String(tupleStr || '').split('.')
  const partial: Partial<OutfitConfig> = {}
  if (SOCK_LENGTHS_CONFIG[len]) {
    partial.length = len
  }
  if (SOCK_CUFFS_CONFIG[cuff]) {
    partial.cuff = cuff
  }
  partial.garter = garter === '1'
  if (SOCK_MATERIALS_CONFIG[mat]) {
    partial.material = mat
  }
  if (SOCK_DENIERS_LIST.includes(Number(den))) {
    partial.denier = Number(den)
  }
  if (SOCK_PATTERNS_CONFIG[pat]) {
    partial.pattern = pat
  }
  const decodedColor = decodeHexFromHash(col || '', SOCK_COLORS_CONFIG)
  if (decodedColor) {
    partial.color = decodedColor
  }
  if (SOCK_MOTIFS_CONFIG[secret]) {
    partial.secret = secret
  }
  partial.wetColor = wetCol && wetCol !== '-' ? decodeHexFromHash(wetCol, SOCK_COLORS_CONFIG) : null
  return createOutfitConfig(partial)
}

function serializeLookToHash(look: LookSpecification): string {
  return `look=${[
    '1',
    look.pose ?? '',
    look.scene ?? '',
    encodeHexForHash(look.backdrop ?? ''),
    packOutfitToTuple(look.legs[0]),
    packOutfitToTuple(look.legs[1]),
  ].join('~')}`
}

function parseLookFromHash(rawHash: string | null | undefined): LookSpecification | null {
  const match = /(?:^|[#&])look=([^&]*)/.exec(String(rawHash || ''))
  if (!match) {
    return null
  }
  let encoded = match[1]
  try {
    encoded = decodeURIComponent(encoded)
  } catch (_e) {
    // Keep raw encoded value if decodeURIComponent fails
  }
  const [version, pose, scene, backdrop, leftLeg, rightLeg] = encoded.split('~')
  if (version !== '1') {
    return null
  }
  const look: LookSpecification = {
    legs: [unpackOutfitFromTuple(leftLeg), unpackOutfitFromTuple(rightLeg === undefined ? leftLeg : rightLeg)],
  }
  if (POSE_PRESETS_CONFIG[pose]) {
    look.pose = pose
  }
  if (SCENE_PRESETS_CONFIG[scene]) {
    look.scene = scene
  }
  const decodedBackdrop = decodeHexFromHash(backdrop || '', BACKDROP_COLORS_CONFIG)
  if (decodedBackdrop) {
    look.backdrop = decodedBackdrop
  }
  return look
}

const createShareUrlFromLook = (look: LookSpecification): string =>
  `${location.origin}${location.pathname}#${serializeLookToHash(look)}`

export {
  BASE_APP_URL,
  createAccordionSection,
  createColorSwatchButton,
  createCustomColorInput,
  createDOMElement,
  createFormRow,
  createRadioPillGroup,
  createRangeSlider,
  createShareUrlFromLook,
  decodeHexFromHash,
  encodeHexForHash,
  HEX_COLOR_REGEX,
  packOutfitToTuple,
  parseLookFromHash,
  SHORT_HEX_REGEX,
  serializeLookToHash,
  unpackOutfitFromTuple,
}
