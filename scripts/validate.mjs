import { readFileSync } from 'node:fs'
import { resolve, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'

const rootDir = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const indexPath = resolve(rootDir, 'plugins.json')

const requiredFields = ['id', 'name', 'author', 'description', 'owner', 'repo', 'version', 'filename', 'minVersion', 'type']
const allowedTypes = new Set(['download', 'webui', 'notification', 'player'])
const semverReg = /^\d+\.\d+\.\d+([-.][0-9A-Za-z.]+)?$/

let data
try {
  data = JSON.parse(readFileSync(indexPath, 'utf-8'))
} catch (err) {
  console.error(`plugins.json 解析失败: ${err.message}`)
  process.exit(1)
}

const errors = []

if (!Array.isArray(data.tags) || data.tags.length === 0) {
  errors.push('顶层字段 tags 必须为非空数组')
}
if (!Array.isArray(data.plugins)) {
  errors.push('顶层字段 plugins 必须为数组')
}

const allowedTags = new Set(Array.isArray(data.tags) ? data.tags : [])
const seenIds = new Set()

for (const [index, plugin] of (data.plugins || []).entries()) {
  const prefix = `plugins[${index}] (${plugin?.id || plugin?.name || 'unknown'})`

  for (const field of requiredFields) {
    if (typeof plugin?.[field] !== 'string' || plugin[field].trim() === '') {
      errors.push(`${prefix}: 缺少或非法的必填字段 "${field}"`)
    }
  }

  if (plugin?.id) {
    if (seenIds.has(plugin.id)) {
      errors.push(`${prefix}: 存在重复的插件 id "${plugin.id}"`)
    }
    seenIds.add(plugin.id)
  }

  if (plugin?.type && !allowedTypes.has(plugin.type)) {
    errors.push(`${prefix}: type "${plugin.type}" 不合法，可选值: ${[...allowedTypes].join(', ')}`)
  }

  if (plugin?.filename && !plugin.filename.endsWith('.jar')) {
    errors.push(`${prefix}: filename 必须以 .jar 结尾`)
  }

  if (plugin?.version && !semverReg.test(plugin.version)) {
    errors.push(`${prefix}: version "${plugin.version}" 不是合法的版本号格式`)
  }

  if (plugin?.minVersion && !semverReg.test(plugin.minVersion)) {
    errors.push(`${prefix}: minVersion "${plugin.minVersion}" 不是合法的版本号格式`)
  }

  if (!Array.isArray(plugin?.tags) || plugin.tags.length === 0) {
    errors.push(`${prefix}: tags 必须为非空数组`)
  } else {
    for (const tag of plugin.tags) {
      if (!allowedTags.has(tag)) {
        errors.push(`${prefix}: 标签 "${tag}" 未在顶层 tags 中声明`)
      }
    }
  }
}

if (errors.length > 0) {
  console.error('plugins.json 校验未通过:')
  for (const err of errors) {
    console.error(`  - ${err}`)
  }
  process.exit(1)
}

console.log(`plugins.json 校验通过（共 ${data.plugins.length} 个插件，${data.tags.length} 个标签）`)
