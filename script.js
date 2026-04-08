import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
  if (error) throw error;

export async function buscarProdutos() {
  const user = await usuarioAtual();
  if (!user) return [];

  const { data, error } = await supabase
    .from('produtos')
    .select('*')
    .eq('user_id', user.id)
    .order('criado_em', { ascending: false });

  if (error) return [];

  return data.map(p => ({
    ...p,
    urlFoto: p.url_foto,
    idLoja: p.user_id,
  }));
}

export async function deletarProduto(id) {
  const { error } = await supabase.from('produtos').delete().eq('id', id);
  if (error) throw error;
}

// --- CONFIGURAÇÃO DA LOJA ---
export async function salvarConfigLoja(nomeLoja, whatsapp) {
  const user = await usuarioAtual();
  if (!user) return;

  const { error } = await supabase.from('usuarios').upsert({
    email: user.email,
    nome_loja: nomeLoja,
    whatsapp,
  });

  if (error) throw error;
}

// --- CARDÁPIO PÚBLICO ---
export async function buscarProdutosPublico(emailDaLoja) {
  const { data: loja } = await supabase
    .from('usuarios')
    .select('email')
    .eq('email', emailDaLoja)
    .single();

  if (!loja) return [];

  const { data: userData } = await supabase.auth.admin?.listUsers?.();

  const { data, error } = await supabase
    .from('produtos')
    .select('*')
    .eq('id_loja', emailDaLoja);

  if (error) return [];

  return data.map(p => ({
    ...p,
    urlFoto: p.url_foto,
  }));
}

export async function buscarDadosLoja(emailDono) {
  const { data, error } = await supabase
    .from('usuarios')
    .select('*')
    .eq('email', emailDono)
    .single();

  if (error) return null;

  return {
    ...data,
    nomeLoja: data.nome_loja,
  };
}