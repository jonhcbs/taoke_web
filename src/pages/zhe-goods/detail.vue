<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useDevice } from '@/hooks/useDevice'
import {
  copyTaobaoPassword,
  fetchPrivilege,
  loadZheProduct,
  pickPrivilegeUrl,
  type ZheProductLike,
} from '@/utils/zhe-coupon'
import { toastError } from '@/utils/message'

const route = useRoute()
const router = useRouter()
const { isMobile } = useDevice()

const taoId = computed(() => decodeURIComponent(String(route.params.taoId || '')))
const product = ref<ZheProductLike | null>(null)
const loading = ref(true)
const linkLoading = ref(false)
const claiming = ref(false)
const copying = ref(false)
const linkError = ref('')
const privilege = ref<any>(null)
const activeImg = ref(0)

const title = computed(
  () => String(product.value?.tao_title || product.value?.title || '商品详情'),
)
const gallery = computed(() => {
  const p = product.value
  if (!p) return [] as string[]
  const pics: string[] = []
  const main = String(p.pict_url || p.mainPic || '').trim()
  if (main) pics.push(main)
  const small = String(p.small_images || p.imgs || '').trim()
  if (small) {
    pics.push(
      ...small
        .split(/[|,]/)
        .map((s) => s.trim())
        .filter(Boolean),
    )
  }
  return [...new Set(pics)]
})

const currentImg = computed(() => gallery.value[activeImg.value] || gallery.value[0] || '')
const actualPrice = computed(() => String(product.value?.quanhou_jiage || product.value?.actualPrice || ''))
const originPrice = computed(() => String(product.value?.size || product.value?.originalPrice || ''))
const couponMoney = computed(() => String(product.value?.coupon_info_money || product.value?.couponPrice || ''))
const couponInfo = computed(() => String(product.value?.coupon_info || ''))
const shopTitle = computed(() => String(product.value?.shop_title || product.value?.shopName || ''))
const volume = computed(() => String(product.value?.volume || product.value?.monthSales || ''))
const intro = computed(() => String(product.value?.jianjie || product.value?.desc || ''))

onMounted(async () => {
  const cached = loadZheProduct(taoId.value)
  if (!cached) {
    loading.value = false
    toastError('商品信息已失效，请返回列表重试')
    return
  }
  product.value = cached
  loading.value = false
  await loadLink()
})

async function loadLink() {
  if (!product.value) return
  linkLoading.value = true
  linkError.value = ''
  try {
    privilege.value = await fetchPrivilege(product.value)
  } catch (e: any) {
    linkError.value = e?.message || '转链失败'
    privilege.value = null
  } finally {
    linkLoading.value = false
  }
}

async function onCoupon() {
  if (!product.value) return
  claiming.value = true
  try {
    let url = pickPrivilegeUrl(privilege.value)
    // 无转链结果时再拉一次；仍失败则提示，绝不跳裸链
    if (!url) {
      try {
        privilege.value = await fetchPrivilege(product.value)
        linkError.value = ''
        url = pickPrivilegeUrl(privilege.value)
      } catch (e: any) {
        linkError.value = e?.message || '转链失败'
        privilege.value = null
      }
    }
    if (!url) {
      toastError('转链失败，请稍后再试')
      return
    }
    const { openExternal } = await import('@/utils/format')
    openExternal(url)
  } finally {
    claiming.value = false
  }
}

async function onCopy() {
  if (!product.value) return
  copying.value = true
  try {
    const pwd = privilege.value?.longTpwd || privilege.value?.tpwd
    if (pwd) {
      const { copyText } = await import('@/utils/format')
      const { toastSuccess } = await import('@/utils/message')
      await copyText(String(pwd))
      toastSuccess('复制成功,打开淘宝APP领取优惠券')
    } else {
      await copyTaobaoPassword(product.value)
    }
  } finally {
    copying.value = false
  }
}
</script>

<template>
  <div v-if="loading" class="loading"><a-spin size="large" /></div>
  <div v-else-if="!product" class="empty">
    <a-empty description="商品不存在或信息已失效">
      <a-button type="primary" @click="router.back()">返回</a-button>
    </a-empty>
  </div>
  <div v-else class="detail-page" :class="{ mobile: isMobile }">
    <div class="page-head">
      <a-button type="text" class="back-btn" @click="router.back()">← 返回</a-button>
      <span class="crumb">商品详情</span>
    </div>

    <!-- 上半：主图 + 购买信息 -->
    <section class="hero">
      <div class="gallery">
        <div class="main-pic">
          <img v-if="currentImg" :src="currentImg" :alt="title" />
        </div>
        <div v-if="gallery.length > 1" class="thumbs">
          <button
            v-for="(img, i) in gallery"
            :key="i"
            class="thumb"
            :class="{ active: i === activeImg }"
            @click="activeImg = i"
          >
            <img :src="img" alt="" />
          </button>
        </div>
      </div>

      <div class="info">
        <h1 class="title">{{ title }}</h1>
        <p v-if="intro" class="intro">{{ intro }}</p>

        <div class="price-box">
          <div class="price-main">
            <span class="label">券后</span>
            <span class="yen">¥</span>
            <span class="num">{{ actualPrice }}</span>
          </div>
          <div class="price-sub">
            <span v-if="originPrice" class="origin">原价 ¥{{ originPrice }}</span>
            <span v-if="couponMoney" class="coupon">优惠券 ¥{{ couponMoney }}</span>
          </div>
        </div>

        <div class="meta-rows">
          <div v-if="couponInfo" class="meta-row">
            <span class="k">优惠</span>
            <span class="v">{{ couponInfo }}</span>
          </div>
          <div v-if="shopTitle" class="meta-row">
            <span class="k">店铺</span>
            <span class="v">{{ shopTitle }}</span>
          </div>
          <div v-if="volume" class="meta-row">
            <span class="k">销量</span>
            <span class="v">{{ volume }}</span>
          </div>
        </div>

        <div v-if="linkLoading" class="link-tip">
          <a-spin size="small" />
          <span>正在生成优惠口令…</span>
        </div>
        <div v-else-if="linkError" class="link-tip err">{{ linkError }}（仍可尝试领券）</div>

        <!-- PC：操作按钮跟在信息区；手机：底部固定栏 -->
        <div v-if="!isMobile" class="actions">
          <a-button type="primary" class="btn pink" size="large" :loading="claiming" @click="onCoupon">
            立即领券
          </a-button>
          <a-button class="btn outline" size="large" :loading="copying" @click="onCopy">
            复制口令
          </a-button>
        </div>
      </div>
    </section>

    <!-- 下半：宝贝详情通栏 -->
    <section class="detail-block">
      <div class="block-title">宝贝详情</div>
      <p v-if="intro" class="intro">{{ intro }}</p>
      <div class="detail-imgs">
        <img v-for="(img, i) in gallery" :key="i" :src="img" alt="" loading="lazy" />
      </div>
    </section>

    <div v-if="isMobile" class="mobile-bar">
      <a-button type="primary" class="btn pink" size="large" :loading="claiming" @click="onCoupon">
        立即领券
      </a-button>
      <a-button class="btn outline" size="large" :loading="copying" @click="onCopy">复制口令</a-button>
    </div>
  </div>
</template>

<style scoped lang="scss">
.loading,
.empty {
  padding: 80px 16px;
  text-align: center;
}

.detail-page {
  max-width: 1100px;
  margin: 0 auto;
  padding-bottom: 24px;

  &.mobile {
    padding-bottom: calc(64px + 56px + env(safe-area-inset-bottom, 0px));
  }
}

.page-head {
  display: flex;
  align-items: center;
  gap: 4px;
  margin-bottom: 12px;
}

.back-btn {
  padding-inline: 4px;
  color: #595959;
}

.crumb {
  color: #8c8c8c;
  font-size: 13px;
}

.hero {
  display: grid;
  grid-template-columns: 420px 1fr;
  gap: 28px;
  background: #fff;
  border-radius: 16px;
  padding: 20px;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.04);
}

.gallery {
  min-width: 0;
}

.main-pic {
  width: 100%;
  aspect-ratio: 1;
  border-radius: 12px;
  overflow: hidden;
  background: #f5f5f5;
  border: 1px solid #f0f0f0;

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
  }
}

.thumbs {
  display: flex;
  gap: 8px;
  margin-top: 12px;
  overflow-x: auto;
  padding-bottom: 2px;
}

.thumb {
  flex: 0 0 64px;
  width: 64px;
  height: 64px;
  padding: 0;
  border: 2px solid transparent;
  border-radius: 8px;
  overflow: hidden;
  background: #f5f5f5;
  cursor: pointer;

  &.active {
    border-color: #eb2f96;
  }

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    display: block;
  }
}

.info {
  min-width: 0;
  display: flex;
  flex-direction: column;
}

.title {
  margin: 0;
  font-size: 20px;
  line-height: 1.45;
  font-weight: 700;
  color: #1f1f1f;
}

.intro {
  margin: 10px 0 0;
  color: #8c8c8c;
  font-size: 13px;
  line-height: 1.6;
}

.price-box {
  margin-top: 18px;
  padding: 14px 16px;
  border-radius: 12px;
  background: linear-gradient(90deg, #fff1f0, #fff7e6);
}

.price-main {
  display: flex;
  align-items: baseline;
  gap: 4px;
  color: #ff4d4f;

  .label {
    font-size: 13px;
    margin-right: 4px;
  }
  .yen {
    font-size: 16px;
    font-weight: 700;
  }
  .num {
    font-size: 36px;
    font-weight: 800;
    line-height: 1;
  }
}

.price-sub {
  margin-top: 8px;
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  align-items: center;
}

.origin {
  color: #8c8c8c;
  text-decoration: line-through;
  font-size: 13px;
}

.coupon {
  color: #ff4d4f;
  background: #fff;
  border: 1px solid #ffccc7;
  border-radius: 4px;
  padding: 2px 8px;
  font-size: 12px;
  font-weight: 600;
}

.meta-rows {
  margin-top: 16px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.meta-row {
  display: grid;
  grid-template-columns: 48px 1fr;
  gap: 12px;
  font-size: 14px;

  .k {
    color: #8c8c8c;
  }
  .v {
    color: #262626;
  }
}

.link-tip {
  margin-top: 14px;
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 12px;
  color: #8c8c8c;

  &.err {
    color: #faad14;
  }
}

.actions {
  margin-top: auto;
  padding-top: 24px;
  display: flex;
  gap: 12px;
}

.btn {
  min-width: 140px;
  height: 48px;
  font-size: 16px;
  border-radius: 8px;

  &.pink {
    background: #eb2f96;
    border-color: #eb2f96;
    flex: 1;

    &:hover {
      background: #c41d7f !important;
      border-color: #c41d7f !important;
    }
  }

  &.outline {
    color: #eb2f96;
    border-color: #eb2f96;
    flex: 1;
  }
}

.detail-block {
  margin-top: 16px;
  background: #fff;
  border-radius: 16px;
  padding: 20px;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.04);
}

.block-title {
  font-size: 16px;
  font-weight: 700;
  margin-bottom: 12px;
  padding-left: 10px;
  border-left: 3px solid #eb2f96;
}

.detail-imgs {
  margin: 12px auto 0;
  max-width: 750px;

  img {
    width: 100%;
    display: block;
    margin: 0 auto;
  }
}

.mobile-bar {
  position: fixed;
  left: 0;
  right: 0;
  bottom: calc(56px + env(safe-area-inset-bottom, 0px));
  z-index: 120;
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
  padding: 8px 16px;
  background: #fff;
  border-top: 1px solid #f0f0f0;
  box-shadow: 0 -4px 16px rgba(0, 0, 0, 0.04);
}

@media (max-width: 899px) {
  .hero {
    grid-template-columns: 1fr;
    gap: 16px;
    padding: 12px;
  }

  .title {
    font-size: 16px;
  }

  .price-main .num {
    font-size: 28px;
  }

  .actions {
    display: none;
  }

  .thumb {
    flex-basis: 56px;
    width: 56px;
    height: 56px;
  }
}

@media (min-width: 900px) and (max-width: 1100px) {
  .hero {
    grid-template-columns: 360px 1fr;
  }
}
</style>
