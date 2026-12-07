<template>
  <section class="ei" aria-labelledby="ei-h">
    <div class="ei-top"><h2 id="ei-h" class="mono">{{ t('Mensagens recebidas') }}</h2>
      <div v-if="admin" class="ei-f" role="group" :aria-label="t('Filtrar por estado')"><button v-for="s in STATES" :key="s" type="button" class="chip" :class="{ on: st === s }" :aria-pressed="st === s" @click="st = s; load()">{{ t(LBL[s]) }}</button></div></div>
    <p class="mono small mut">{{ t('Só você e os administradores veem estas mensagens. Nada vai para o site sem sua aprovação.') }}</p>
    <p v-if="state === 'loading'" class="mono mut" role="status" aria-busy="true">{{ t('Carregando…') }}</p>
    <p v-else-if="state === 'error'" class="mono mut" role="status">{{ t('Dado indisponível no momento. Tente recarregar a página.') }}</p>
    <p v-else-if="!rows.length" class="mono mut">{{ t('Nenhuma mensagem.') }}</p>
    <ul v-else>
      <li v-for="m in rows" :key="m.id" :class="m.status">
        <div class="ei-m mono"><span class="ei-kind">{{ m.kind === 'partnership' ? t('Proposta de parceria') : t('Comentário') }}</span><span>{{ m.author_name || m.author_email }}</span><span v-if="m.anchor">{{ t('em') }}: {{ m.anchor }}</span><span>{{ (m.created_at || '').slice(0, 10) }}</span><span class="ei-st">{{ t(LBL[m.status] || m.status) }}</span></div>
        <p class="ei-b">{{ m.body }}</p>
        <p v-if="m.author_email && m.author_name" class="mono small mut">{{ m.author_email }}</p>
        <div v-if="m.status === 'pending' || m.status === 'accepted'" class="ei-a">
          <button v-if="m.status === 'pending'" type="button" class="btn sm" :disabled="busy === m.id" @click="decide(m, 'accepted')">{{ t('Aceitar') }}</button>
          <button v-if="m.status === 'pending'" type="button" class="btn sm line" :disabled="busy === m.id" @click="decide(m, 'rejected')">{{ t('Recusar') }}</button>
          <button type="button" class="btn sm line" :disabled="busy === m.id" @click="decide(m, 'archived')">{{ t('Arquivar') }}</button>
        </div>
      </li>
    </ul>
    <p v-if="msg" class="mono small" role="status">{{ msg }}</p>
  </section>
</template>

<script setup lang="ts">
import { vulcanApi } from '~/composables/useVulcanAuth'
// Owner inbox: pass target-type and target-id. Admin inbox (all entities): pass admin.
const props = defineProps<{ targetType?: 'person' | 'place'; targetId?: string; admin?: boolean }>()
const { t } = useLocale()
type M = { id: string; target_type?: string; target_id?: string; author_email: string; author_name?: string | null; anchor?: string | null; kind: string; body: string; status: string; created_at?: string }
const STATES = ['pending', 'accepted', 'rejected', 'archived'] as const
const LBL: Record<string, string> = { pending: 'Pendentes', accepted: 'Aceitas', rejected: 'Recusadas', archived: 'Arquivadas' }
const state = ref<'loading' | 'ok' | 'error'>('loading'), rows = ref<M[]>([]), st = ref<string>('pending'), busy = ref(''), msg = ref('')
async function load() {
  state.value = 'loading'
  try {
    const r = props.admin ? await vulcanApi<{ messages: M[] }>(`/admin/entity-messages?status=${st.value}`) : await vulcanApi<{ messages: M[] }>(`/my/messages?target_type=${props.targetType}&target_id=${props.targetId}`)
    rows.value = r.messages || []; state.value = 'ok'
  } catch { state.value = 'error' }
}
async function decide(m: M, status: 'accepted' | 'rejected' | 'archived') {
  busy.value = m.id; msg.value = ''
  try { await vulcanApi('/my/messages/decide', { method: 'POST', body: { id: m.id, status } }); m.status = status; if (props.admin) rows.value = rows.value.filter((x) => x.status === st.value || st.value === '') }
  catch { msg.value = t('Não foi possível salvar a decisão.') } finally { busy.value = '' }
}
onMounted(load)
</script>

<style scoped>
.ei { display: grid; gap: .8rem } .ei-top { display: flex; flex-wrap: wrap; gap: .6rem 1rem; align-items: center; justify-content: space-between } .ei-top h2 { margin: 0; font-size: 0.8125rem; letter-spacing: .12em; text-transform: uppercase; opacity: .7 }
.ei-f { display: flex; flex-wrap: wrap; gap: .4rem } .ei ul { list-style: none; margin: 0; padding: 0; display: grid; gap: .7rem }
.ei li { border: 1px solid var(--hair); border-radius: 18px; padding: .9rem 1rem; background: var(--surface); display: grid; gap: .5rem } .ei li.rejected, .ei li.archived { opacity: .6 }
.ei-m { display: flex; flex-wrap: wrap; gap: .2rem .8rem; font-size: 0.7812rem; letter-spacing: .08em; text-transform: uppercase } .ei-kind { color: var(--acc-t) } .ei-st { opacity: .7 }
.ei-b { margin: 0; line-height: 1.55; white-space: pre-wrap; overflow-wrap: anywhere } .ei-a { display: flex; flex-wrap: wrap; gap: .5rem }
</style>
