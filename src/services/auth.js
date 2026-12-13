// 本地 mock 登录服务：后续接入真实后端时只需替换 login 实现
const STORAGE_KEY = 'supplier_admin_user'

export const DEMO_ACCOUNTS = [
  { username: 'admin', password: '123456', name: '系统管理员', role: 'admin', title: '平台管理员' },
  { username: 'zhangmin', password: '123456', name: '张敏', role: 'member', createdBy: '张敏', title: '采购专员' },
  { username: 'liqiang', password: '123456', name: '李强', role: 'member', createdBy: '李强', title: '供应商管理员' },
]

export function getStoredUser() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null')
  } catch {
    return null
  }
}

export function setStoredUser(user) {
  if (user) localStorage.setItem(STORAGE_KEY, JSON.stringify(user))
  else localStorage.removeItem(STORAGE_KEY)
}

export function updateStoredUser(patch) {
  const current = getStoredUser()
  if (!current) return null
  const next = { ...current, ...patch }
  setStoredUser(next)
  return next
}

export function clearStoredUser() {
  localStorage.removeItem(STORAGE_KEY)
}

export function canSeeAllSuppliers(user) {
  return user?.role === 'admin'
}

export function login({ username, password }) {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      const account = DEMO_ACCOUNTS.find((item) => item.username === username.trim())
      if (!account) {
        reject(new Error('账号不存在'))
        return
      }
      if (account.password !== password) {
        reject(new Error('密码错误'))
        return
      }
      const { password: _password, ...user } = account
      setStoredUser(user)
      resolve(user)
    }, 400)
  })
}
