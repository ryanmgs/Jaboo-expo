
import React, { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator, Alert, Image, KeyboardAvoidingView, Modal, Platform,
  Pressable, SafeAreaView, ScrollView, StatusBar, StyleSheet,
  Text, TextInput, View,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { MaterialCommunityIcons } from '@expo/vector-icons';

const C = {
  green: '#245B40',
  dark: '#20372B',
  light: '#E9EDE5',
  beige: '#F5F3EA',
  white: '#FFFFFF',
  text: '#27382D',
  muted: '#7B857C',
  red: '#B45A4B',
  border: '#E5E7E0',
  paleRed: '#F8EDEA',
  paleGreen: '#E8F1E9',
  gold: '#B18B47',
};

const STORAGE_KEY = 'jaboo.mobile.v3';
const SECURE_TOKEN_KEY = 'jaboo.api.token';
const DEFAULT_API_URL = '';

const money = (value) =>
  new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(Number(value || 0));

const num = (value) => {
  if (typeof value === 'number') return value;

  const raw = String(value ?? '')
    .trim()
    .replace(/R\$/g, '')
    .replace(/\s/g, '');

  if (!raw) return 0;

  const normalized = raw.includes(',')
    ? raw.replace(/\./g, '').replace(',', '.')
    : raw;

  const parsed = Number(normalized);
  return Number.isFinite(parsed) ? parsed : 0;
};

const today = () => {
  const d = new Date();
  return new Date(
    d.getTime() - d.getTimezoneOffset() * 60000
  ).toISOString().slice(0, 10);
};

const monthKey = (date = today()) =>
  String(date).slice(0, 7);

const brDate = (date) => {
  if (!date) return '—';

  const d = String(date).slice(0, 10).split('-');

  return d.length === 3
    ? `${d[2]}/${d[1]}/${d[0]}`
    : String(date);
};

const uid = () =>
  `${Date.now()}-${Math.floor(Math.random() * 100000)}`;

const emptyData = () => ({
  transactions: [],
  accounts: [],
  categories: [],
  goals: [],
  budgets: [],
  investments: [],
  investmentMovements: [],
  simulations: [],
});

const demoData = () => {
  const m = monthKey();
  const [year, month] = m.split('-').map(Number);

  const date = (day) =>
    `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;

  return {
    accounts: [
      {
        id: 'a1',
        nome: 'Conta principal',
        tipo: 'banco',
        instituicao: 'Banco principal',
        saldo_inicial: 1850,
        incluir_no_patrimonio: 1,
        ativo: 1,
        cor: C.green,
      },
      {
        id: 'a2',
        nome: 'Carteira',
        tipo: 'dinheiro',
        instituicao: '',
        saldo_inicial: 220,
        incluir_no_patrimonio: 1,
        ativo: 1,
        cor: C.gold,
      },
    ],

    categories: [
      { id: 'c1', nome: 'Salário', tipo: 'receita', ativo: 1 },
      { id: 'c2', nome: 'Alimentação', tipo: 'despesa', ativo: 1 },
      { id: 'c3', nome: 'Transporte', tipo: 'despesa', ativo: 1 },
      { id: 'c4', nome: 'Lazer', tipo: 'despesa', ativo: 1 },
      { id: 'c5', nome: 'Outros', tipo: 'despesa', ativo: 1 },
    ],

    transactions: [
      {
        id: 't1',
        descricao: 'Receita mensal',
        tipo: 'receita',
        valor: 2500,
        status: 'efetivada',
        data_competencia: date(2),
        conta_id: 'a1',
        categoria_id: 'c1',
        conta_nome: 'Conta principal',
        categoria_nome: 'Salário',
      },
      {
        id: 't2',
        descricao: 'Mercado',
        tipo: 'despesa',
        valor: 286.4,
        status: 'efetivada',
        data_competencia: date(5),
        conta_id: 'a1',
        categoria_id: 'c2',
        conta_nome: 'Conta principal',
        categoria_nome: 'Alimentação',
      },
      {
        id: 't3',
        descricao: 'Transporte',
        tipo: 'despesa',
        valor: 95,
        status: 'efetivada',
        data_competencia: date(8),
        conta_id: 'a2',
        categoria_id: 'c3',
        conta_nome: 'Carteira',
        categoria_nome: 'Transporte',
      },
      {
        id: 't4',
        descricao: 'Compra planejada',
        tipo: 'despesa',
        valor: 180,
        status: 'pendente',
        data_competencia: date(20),
        conta_id: 'a1',
        categoria_id: 'c4',
        conta_nome: 'Conta principal',
        categoria_nome: 'Lazer',
      },
    ],

    goals: [
      {
        id: 'g1',
        nome: 'Reserva de emergência',
        valor_objetivo: 5000,
        valor_atual: 1250,
        data_limite: `${year}-12-31`,
        status: 'ativa',
        cor: C.green,
      },
      {
        id: 'g2',
        nome: 'Novo computador',
        valor_objetivo: 3500,
        valor_atual: 900,
        data_limite: `${year + 1}-06-30`,
        status: 'ativa',
        cor: C.gold,
      },
    ],

    budgets: [
      {
        id: 'b1',
        nome: 'Alimentação',
        categoria_id: 'c2',
        valor_limite: 700,
        ano: year,
        mes: month,
        alerta_percentual: 80,
        ativo: 1,
      },
      {
        id: 'b2',
        nome: 'Transporte',
        categoria_id: 'c3',
        valor_limite: 250,
        ano: year,
        mes: month,
        alerta_percentual: 80,
        ativo: 1,
      },
    ],

    investments: [
      {
        id: 'i1',
        nome: 'Reserva em renda fixa',
        tipo: 'renda_fixa',
        instituicao: 'Instituição financeira',
        ticker: '',
        quantidade: 1,
        preco_medio: 1000,
        valor_investido: 1000,
        valor_atual: 1045,
        ativo: 1,
      },
    ],

    simulations: [],
  };
};

async function readToken() {
  try {
    if (Platform.OS !== 'web') {
      const SecureStore = require('expo-secure-store');
      return await SecureStore.getItemAsync(SECURE_TOKEN_KEY);
    }
  } catch (_) {}

  try {
    return await AsyncStorage.getItem(SECURE_TOKEN_KEY);
  } catch (_) {
    return null;
  }
}

async function writeToken(token) {
  try {
    if (Platform.OS !== 'web') {
      const SecureStore = require('expo-secure-store');

      if (token) {
        return await SecureStore.setItemAsync(
          SECURE_TOKEN_KEY,
          token
        );
      }

      return await SecureStore.deleteItemAsync(SECURE_TOKEN_KEY);
    }
  } catch (_) {}

  if (token) {
    return AsyncStorage.setItem(SECURE_TOKEN_KEY, token);
  }

  return AsyncStorage.removeItem(SECURE_TOKEN_KEY);
}

function Icon({ name, size = 20, color = C.text }) {
  return (
    <MaterialCommunityIcons
      name={name}
      size={size}
      color={color}
    />
  );
}

function Button({
  title,
  onPress,
  variant = 'primary',
  icon,
  disabled,
  small,
}) {
  return (
    <Pressable
      disabled={disabled}
      onPress={onPress}
      style={[
        styles.button,
        variant === 'secondary' && styles.buttonSecondary,
        variant === 'ghost' && styles.buttonGhost,
        variant === 'danger' && styles.buttonDanger,
        small && styles.buttonSmall,
        disabled && { opacity: 0.5 },
      ]}
    >
      {icon ? (
        <Icon
          name={icon}
          size={small ? 16 : 18}
          color={
            variant === 'primary' || variant === 'danger'
              ? C.white
              : C.green
          }
        />
      ) : null}

      <Text
        style={[
          styles.buttonText,
          (variant !== 'primary' && variant !== 'danger') && {
            color: C.green,
          },
          small && { fontSize: 12 },
        ]}
      >
        {title}
      </Text>
    </Pressable>
  );
}

function Card({ children, style }) {
  return <View style={[styles.card, style]}>{children}</View>;
}

function Label({ children }) {
  return <Text style={styles.label}>{children}</Text>;
}

function Field({
  label,
  value,
  onChangeText,
  placeholder,
  keyboardType,
  multiline,
  secureTextEntry,
  autoCapitalize,
}) {
  return (
    <View style={styles.fieldWrap}>
      <Label>{label}</Label>

      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder || ''}
        placeholderTextColor="#9AA39B"
        keyboardType={keyboardType || 'default'}
        multiline={multiline}
        secureTextEntry={secureTextEntry}
        autoCapitalize={autoCapitalize || 'sentences'}
        style={[
          styles.input,
          multiline && {
            minHeight: 84,
            textAlignVertical: 'top',
          },
        ]}
      />
    </View>
  );
}

function SelectChips({ label, options, value, onChange }) {
  return (
    <View style={styles.fieldWrap}>
      <Label>{label}</Label>

      <View style={styles.chipWrap}>
        {options.map((item) => (
          <Pressable
            key={String(item.value)}
            onPress={() => onChange(item.value)}
            style={[
              styles.choiceChip,
              value === item.value && styles.choiceChipActive,
            ]}
          >
            <Text
              style={[
                styles.choiceChipText,
                value === item.value && styles.choiceChipTextActive,
              ]}
            >
              {item.label}
            </Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

function SectionTitle({ title, action, onAction }) {
  return (
    <View style={styles.sectionTitle}>
      <Text style={styles.sectionTitleText}>{title}</Text>

      {action ? (
        <Pressable onPress={onAction}>
          <Text style={styles.linkText}>{action}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

function Stat({ label, value, icon, accent = C.green, note }) {
  return (
    <View style={styles.statCard}>
      <View style={styles.statTop}>
        <Text style={styles.statLabel}>{label}</Text>

        <View
          style={[
            styles.statIcon,
            { backgroundColor: accent + '18' },
          ]}
        >
          <Icon name={icon} color={accent} size={18} />
        </View>
      </View>

      <Text style={styles.statValue}>{value}</Text>

      {note ? <Text style={styles.statNote}>{note}</Text> : null}
    </View>
  );
}

function Progress({ value, total, color = C.green }) {
  const pct =
    total > 0
      ? Math.max(0, Math.min(100, (value / total) * 100))
      : 0;

  return (
    <View style={styles.progressTrack}>
      <View
        style={[
          styles.progressFill,
          {
            width: `${pct}%`,
            backgroundColor: color,
          },
        ]}
      />
    </View>
  );
}

export default function App() {
  const [ready, setReady] = useState(false);
  const [screen, setScreen] = useState('home');
  const [authView, setAuthView] = useState('login');
  const [user, setUser] = useState(null);
  const [mode, setMode] = useState('demo');
  const [token, setToken] = useState(null);
  const [apiUrl, setApiUrl] = useState(DEFAULT_API_URL);
  const [data, setData] = useState(emptyData());
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState('');
  const [modal, setModal] = useState(null);
  const [draft, setDraft] = useState({});
  const [txFilter, setTxFilter] = useState('todas');
  const [search, setSearch] = useState('');
  const [authName, setAuthName] = useState('');
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authPassword2, setAuthPassword2] = useState('');
  const [showBalance, setShowBalance] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        let saved = null;

        if (raw) {
          saved = JSON.parse(raw);
          setApiUrl(saved.apiUrl || '');
          setData({
            ...emptyData(),
            ...(saved.data || {}),
          });
        } else {
          setData(demoData());
        }

        const storedToken = await readToken();

        if (storedToken) setToken(storedToken);

        if (saved?.user && (saved.mode !== 'online' || storedToken)) {
          setUser(saved.user);
          setMode(saved.mode || 'demo');
        } else if (saved?.mode === 'online') {
          await writeToken(null);
          setUser(null);
          setMode('demo');
        }
      } catch (e) {
        setData(demoData());
        setToast(
          'Não foi possível recuperar os dados locais. Uma demonstração foi carregada.'
        );
      } finally {
        setReady(true);
      }
    })();
  }, []);

  useEffect(() => {
    if (!ready) return;

    AsyncStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ apiUrl, data, user, mode })
    ).catch(() => {});
  }, [ready, apiUrl, data, user, mode]);

  useEffect(() => {
    if (!toast) return;

    const timer = setTimeout(() => setToast(''), 3200);

    return () => clearTimeout(timer);
  }, [toast]);

  const apiRequest = async (
    route,
    method = 'GET',
    body = null,
    authToken = token
  ) => {
    if (!apiUrl.trim()) {
      throw new Error(
        'Configure o endereço da API PHP nas configurações.'
      );
    }

    const base = apiUrl
      .trim()
      .replace(/\?route=.*$/i, '')
      .replace(/\?$/, '');

    const separator = base.includes('?') ? '&' : '?';

    let response;

    try {
      response = await fetch(
        `${base}${separator}route=${encodeURIComponent(route)}`,
        {
          method,
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
            ...(authToken
              ? { Authorization: `Bearer ${authToken}` }
              : {}),
          },
          ...(body ? { body: JSON.stringify(body) } : {}),
        }
      );
    } catch (error) {
      const isHttpsPage =
        Platform.OS === 'web' &&
        typeof window !== 'undefined' &&
        window.location.protocol === 'https:';

      const isLocalHttp =
        /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?\//i.test(base);

      if (isHttpsPage && isLocalHttp) {
        throw new Error(
          'O Snack está aberto em HTTPS e sua API usa HTTP local. O navegador pode bloquear essa conexão. Para conectar o Snack, publique a API com HTTPS ou use um túnel HTTPS apontando para o XAMPP. O endereço localhost também não funciona no celular.'
        );
      }

      throw new Error(
        'Não foi possível alcançar a API. Confira se o Apache está ligado, se o endereço está correto e se a API aceita requisições do Snack. Detalhe: ' +
          (error?.message || 'falha de rede')
      );
    }

    let json;

    try {
      json = await response.json();
    } catch (_) {
      throw new Error(
        'A API retornou uma resposta inválida. Confira o endereço e a configuração do servidor.'
      );
    }

    if (!response.ok || json.ok === false) {
      throw new Error(
        json.message || `Falha na API (${response.status}).`
      );
    }

    return json.data;
  };

  const refreshRemote = async (authToken = token) => {
    const [
      accounts,
      transactions,
      categories,
      goals,
      budgets,
      investments,
      simulations,
    ] = await Promise.all([
      apiRequest('accounts/list', 'GET', null, authToken),
      apiRequest('transactions/list', 'GET', null, authToken),
      apiRequest('categories/list', 'GET', null, authToken),
      apiRequest('goals/list', 'GET', null, authToken),
      apiRequest('budgets/list', 'GET', null, authToken),
      apiRequest('investments/list', 'GET', null, authToken),
      apiRequest('simulations/list', 'GET', null, authToken),
    ]);

    setData((prev) => ({
      ...prev,
      accounts: accounts || [],
      transactions: transactions || [],
      categories: categories || [],
      goals: goals || [],
      budgets: budgets || [],
      investments: investments || [],
      simulations: simulations || [],
    }));
  };

  const signInOnline = async () => {
    if (!authEmail.trim() || !authPassword) {
      return setToast('Informe seu e-mail e sua senha.');
    }

    setBusy(true);

    try {
      const result = await apiRequest(
        'auth/login',
        'POST',
        {
          email: authEmail.trim(),
          senha: authPassword,
        },
        null
      );

      if (!result?.token || !result?.usuario) {
        throw new Error(
          'A API não retornou os dados de autenticação esperados.'
        );
      }

      await writeToken(result.token);
      await refreshRemote(result.token);

      setToken(result.token);
      setUser(result.usuario);
      setMode('online');
      setScreen('home');
      setToast('Login realizado. Dados sincronizados com o JABOO.');
    } catch (e) {
      await writeToken(null);
      setToken(null);
      setUser(null);
      setMode('demo');
      setToast(e.message || 'Não foi possível entrar.');
    } finally {
      setBusy(false);
    }
  };

  const registerOnline = async () => {
    if (
      authName.trim().length < 2 ||
      !authEmail.trim() ||
      authPassword.length < 8 ||
      authPassword !== authPassword2
    ) {
      return setToast(
        'Confira nome, e-mail e senha. A senha deve ter ao menos 8 caracteres e as confirmações devem coincidir.'
      );
    }

    setBusy(true);

    try {
      const result = await apiRequest(
        'auth/register',
        'POST',
        {
          nome: authName.trim(),
          email: authEmail.trim(),
          senha: authPassword,
        },
        null
      );

      if (!result?.token || !result?.usuario) {
        throw new Error(
          'A API não retornou os dados de autenticação esperados.'
        );
      }

      await writeToken(result.token);
      await refreshRemote(result.token);

      setToken(result.token);
      setUser(result.usuario);
      setMode('online');
      setScreen('home');
      setToast('Conta criada e conectada ao JABOO.');
    } catch (e) {
      await writeToken(null);
      setToken(null);
      setUser(null);
      setMode('demo');
      setToast(e.message || 'Não foi possível criar a conta.');
    } finally {
      setBusy(false);
    }
  };

  const enterDemo = (newUser = false) => {
    const loadedData = newUser
      ? demoData()
      : (data.accounts.length ? data : demoData());

    setData(loadedData);
    setMode('demo');
    setToken(null);
    writeToken(null);

    setUser({
      nome:
        newUser && authName.trim()
          ? authName.trim()
          : 'Usuário de demonstração',
      email: authEmail || 'demo@jaboo.app',
    });

    setScreen('home');
    setToast(
      'Modo demonstração ativado. Os dados ficam apenas neste dispositivo.'
    );
  };

  const signOut = async () => {
    setUser(null);
    setToken(null);
    setMode('demo');

    await writeToken(null);

    setScreen('home');
    setToast('Você saiu da conta.');
  };

  const perform = async (route, method, body, localUpdate) => {
    if (mode === 'online') {
      await apiRequest(route, method, body);
      await refreshRemote();
    } else {
      setData((prev) => localUpdate(prev));
    }
  };

  const totalIncome = useMemo(
    () =>
      data.transactions
        .filter(
          (t) =>
            t.status === 'efetivada' &&
            t.tipo === 'receita' &&
            monthKey(t.data_competencia) === monthKey()
        )
        .reduce((s, t) => s + num(t.valor), 0),
    [data.transactions]
  );

  const totalExpense = useMemo(
    () =>
      data.transactions
        .filter(
          (t) =>
            t.status === 'efetivada' &&
            t.tipo === 'despesa' &&
            monthKey(t.data_competencia) === monthKey()
        )
        .reduce((s, t) => s + num(t.valor), 0),
    [data.transactions]
  );

  const accountsTotal = useMemo(
    () =>
      data.accounts
        .filter((a) => Number(a.ativo) === 1)
        .reduce((sum, a) => {
          const related = data.transactions.filter(
            (t) =>
              String(t.conta_id) === String(a.id) &&
              t.status === 'efetivada'
          );

          return (
            sum +
            num(a.saldo_inicial) +
            related.reduce(
              (v, t) =>
                v +
                (t.tipo === 'receita'
                  ? num(t.valor)
                  : -num(t.valor)),
              0
            )
          );
        }, 0),
    [data.accounts, data.transactions]
  );

  const investmentTotal = useMemo(
    () =>
      data.investments
        .filter((i) => Number(i.ativo) === 1)
        .reduce((s, i) => s + num(i.valor_atual), 0),
    [data.investments]
  );

  const netWorthAccounts = useMemo(
    () =>
      data.accounts
        .filter(
          (a) =>
            Number(a.ativo) === 1 &&
            Number(a.incluir_no_patrimonio ?? 1) === 1
        )
        .reduce((sum, a) => {
          const related = data.transactions.filter(
            (t) =>
              String(t.conta_id) === String(a.id) &&
              t.status === 'efetivada'
          );

          return (
            sum +
            num(a.saldo_inicial) +
            related.reduce(
              (v, t) =>
                v +
                (t.tipo === 'receita'
                  ? num(t.valor)
                  : -num(t.valor)),
              0
            )
          );
        }, 0),
    [data.accounts, data.transactions]
  );

  const netWorth = useMemo(
    () => netWorthAccounts + investmentTotal,
    [netWorthAccounts, investmentTotal]
  );

  const openModal = (type, item = null) => {
    const base = {
      transaction: {
        descricao: '',
        tipo: 'despesa',
        valor: '',
        status: 'efetivada',
        conta_id: data.accounts[0]?.id || '',
        categoria_id: '',
        data_competencia: today(),
        observacoes: '',
      },

      account: {
        nome: '',
        tipo: 'banco',
        instituicao: '',
        saldo_inicial: '0',
        incluir_no_patrimonio: 1,
        cor: C.green,
      },

      goal: {
        nome: '',
        valor_objetivo: '',
        data_limite: '',
      },

      contribution: {
        meta_id: item?.id || '',
        valor: '',
        data_aporte: today(),
        descricao: '',
      },

      budget: {
        nome: '',
        categoria_id:
          data.categories.find((c) => c.tipo === 'despesa')?.id || '',
        valor_limite: '',
        alerta_percentual: '80',
        mes: Number(today().slice(5, 7)),
        ano: Number(today().slice(0, 4)),
      },

      investment: {
        nome: '',
        tipo: 'renda_fixa',
        instituicao: '',
        ticker: '',
        quantidade: '0',
        preco_medio: '0',
        valor_investido: '',
        valor_atual: '',
        data_inicio: today(),
        observacoes: '',
      },

      movement: {
        investimento_id: item?.id || '',
        tipo_movimento: 'aporte',
        quantidade_movimento: '0',
        valor_movimento: '',
        data_movimentacao: today(),
        descricao_movimentacao: '',
      },

      evaluation: {
        investimento_id: item?.id || '',
        valor_atual: String(item?.valor_atual ?? ''),
        quantidade_avaliacao: String(item?.quantidade ?? ''),
        data_avaliacao: today(),
      },

      simulation: {
        nome: '',
        valor_inicial: '1000',
        aporte_mensal: '200',
        taxa_juros_mensal: '0.7',
        periodo_meses: '24',
        tipo_taxa: 'estimada',
      },

      api: { apiUrl },

      category: {
        nome: '',
        tipo: 'despesa',
      },
    };

    setDraft({
      ...(base[type] || {}),
      ...(item || {}),
      ...(type === 'contribution'
        ? { meta_id: item?.id || '' }
        : {}),
    });

    setModal({
      type,
      id: item?.id || null,
    });
  };

  const setValue = (key, value) => {
    setDraft((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  const saveModal = async () => {
    if (!modal) return;

    const type = modal.type;

    try {
      setBusy(true);

      if (type === 'api') {
        const url = String(draft.apiUrl || '').trim();

        if (url && !/^https?:\/\//i.test(url)) {
          throw new Error(
            'O endereço deve começar com https:// ou http://.'
          );
        }

        setApiUrl(url);
        setModal(null);
        setToast('Endereço da API salvo neste dispositivo.');
        return;
      }

      if (type === 'transaction') {
        if (
          !draft.descricao?.trim() ||
          num(draft.valor) <= 0 ||
          !draft.conta_id
        ) {
          throw new Error(
            'Informe descrição, valor maior que zero e conta.'
          );
        }

        const body = {
          ...draft,
          valor: String(num(draft.valor)),
          conta_id: Number(draft.conta_id),
          categoria_id: draft.categoria_id
            ? Number(draft.categoria_id)
            : null,
        };

        if (mode === 'online') {
          await perform(
            modal.id
              ? 'transactions/update'
              : 'transactions/create',
            'POST',
            { ...body, id: modal.id },
            () => data
          );
        } else {
          setData((prev) => {
            const account = prev.accounts.find(
              (a) => String(a.id) === String(body.conta_id)
            );

            const category = prev.categories.find(
              (c) => String(c.id) === String(body.categoria_id)
            );

            const row = {
              ...body,
              id: modal.id || uid(),
              conta_nome: account?.nome || 'Conta',
              categoria_nome: category?.nome || 'Sem categoria',
            };

            return {
              ...prev,
              transactions: modal.id
                ? prev.transactions.map((t) =>
                    String(t.id) === String(modal.id) ? row : t
                  )
                : [row, ...prev.transactions],
            };
          });
        }
      } else if (type === 'account') {
        if (!draft.nome?.trim()) {
          throw new Error('Informe o nome da conta.');
        }

        const body = {
          ...draft,
          saldo_inicial: String(num(draft.saldo_inicial)),
          incluir_no_patrimonio: Number(draft.incluir_no_patrimonio),
        };

        await perform(
          'accounts/create',
          'POST',
          body,
          (prev) => ({
            ...prev,
            accounts: [
              { ...body, id: uid(), ativo: 1 },
              ...prev.accounts,
            ],
          })
        );
      } else if (type === 'goal') {
        if (
          !draft.nome?.trim() ||
          num(draft.valor_objetivo) <= 0
        ) {
          throw new Error(
            'Informe o nome e um objetivo maior que zero.'
          );
        }

        const body = {
          ...draft,
          valor_objetivo: String(num(draft.valor_objetivo)),
          data_inicio: today(),
        };

        await perform(
          'goals/create',
          'POST',
          body,
          (prev) => ({
            ...prev,
            goals: [
              {
                ...body,
                id: uid(),
                valor_atual: 0,
                status: 'ativa',
                cor: C.green,
              },
              ...prev.goals,
            ],
          })
        );
      } else if (type === 'contribution') {
        if (num(draft.valor) <= 0) {
          throw new Error('Informe um valor de aporte maior que zero.');
        }

        const body = {
          ...draft,
          valor: String(num(draft.valor)),
          meta_id: Number(draft.meta_id),
        };

        await perform(
          'goals/contribute',
          'POST',
          body,
          (prev) => ({
            ...prev,
            goals: prev.goals.map((g) =>
              String(g.id) === String(body.meta_id)
                ? {
                    ...g,
                    valor_atual: num(g.valor_atual) + num(body.valor),
                    status:
                      num(g.valor_atual) + num(body.valor) >=
                      num(g.valor_objetivo)
                        ? 'concluida'
                        : g.status,
                  }
                : g
            ),
          })
        );
      } else if (type === 'budget') {
        if (
          !draft.nome?.trim() ||
          !draft.categoria_id ||
          num(draft.valor_limite) <= 0
        ) {
          throw new Error(
            'Informe nome, categoria e limite maior que zero.'
          );
        }

        const body = {
          ...draft,
          categoria_id: Number(draft.categoria_id),
          valor_limite: String(num(draft.valor_limite)),
          ano: Number(draft.ano),
          mes: Number(draft.mes),
          alerta_percentual: Number(draft.alerta_percentual),
        };

        await perform(
          'budgets/create',
          'POST',
          body,
          (prev) => ({
            ...prev,
            budgets: [
              { ...body, id: uid(), ativo: 1 },
              ...prev.budgets,
            ],
          })
        );
      } else if (type === 'investment') {
        if (!draft.nome?.trim()) {
          throw new Error('Informe o nome do investimento.');
        }

        const body = {
          ...draft,
          quantidade: String(num(draft.quantidade)),
          preco_medio: String(num(draft.preco_medio)),
          valor_investido: String(num(draft.valor_investido)),
          valor_atual: String(num(draft.valor_atual)),
        };

        await perform(
          'investments/create',
          'POST',
          body,
          (prev) => ({
            ...prev,
            investments: [
              { ...body, id: uid(), ativo: 1 },
              ...prev.investments,
            ],
          })
        );
      } else if (type === 'movement') {
        const amount = num(draft.valor_movimento);
        const quantity = num(draft.quantidade_movimento);

        if (
          amount <= 0 ||
          quantity < 0 ||
          !draft.investimento_id
        ) {
          throw new Error(
            'Informe um valor positivo e uma quantidade válida.'
          );
        }

        const selectedInvestment = data.investments.find(
          (i) => String(i.id) === String(draft.investimento_id)
        );

        if (!selectedInvestment) {
          throw new Error('Investimento não encontrado.');
        }

        if (
          draft.tipo_movimento === 'resgate' &&
          quantity > 0 &&
          quantity > num(selectedInvestment.quantidade) + 0.00000001
        ) {
          throw new Error(
            'Quantidade do resgate maior que a posição.'
          );
        }

        if (
          draft.tipo_movimento === 'resgate' &&
          quantity === 0 &&
          amount > num(selectedInvestment.valor_investido) + 0.00000001
        ) {
          throw new Error(
            'Resgate maior que o valor investido.'
          );
        }

        const body = {
          ...draft,
          investimento_id: Number(draft.investimento_id),
          valor_movimento: String(amount),
          quantidade_movimento: String(quantity),
        };

        await perform(
          'investments/movement',
          'POST',
          body,
          (prev) => ({
            ...prev,
            investments: prev.investments.map((i) => {
              if (
                String(i.id) !== String(body.investimento_id)
              ) {
                return i;
              }

              let qty = num(i.quantidade);
              let invested = num(i.valor_investido);
              let average = num(i.preco_medio);

              if (body.tipo_movimento === 'aporte') {
                qty += quantity;
                invested += amount;
                average = qty > 0 ? invested / qty : average;
              }

              if (body.tipo_movimento === 'resgate') {
                if (quantity > 0) {
                  qty = Math.max(0, qty - quantity);
                  invested = qty * average;
                } else {
                  invested = Math.max(0, invested - amount);
                }
              }

              return {
                ...i,
                quantidade: qty,
                valor_investido: invested,
                preco_medio: average,
              };
            }),

            investmentMovements: [
              { ...body, id: uid() },
              ...(prev.investmentMovements || []),
            ],
          })
        );
      } else if (type === 'evaluation') {
        const current = num(draft.valor_atual);
        const quantity = num(draft.quantidade_avaliacao);

        if (
          current < 0 ||
          quantity < 0 ||
          !draft.investimento_id
        ) {
          throw new Error(
            'Informe valores válidos para a avaliação.'
          );
        }

        const body = {
          ...draft,
          investimento_id: Number(draft.investimento_id),
          valor_atual: String(current),
          quantidade: String(quantity),
        };

        await perform(
          'investments/evaluate',
          'POST',
          body,
          (prev) => ({
            ...prev,
            investments: prev.investments.map((i) =>
              String(i.id) === String(body.investimento_id)
                ? {
                    ...i,
                    valor_atual: current,
                    quantidade,
                  }
                : i
            ),
          })
        );
      } else if (type === 'category') {
        if (!draft.nome?.trim()) {
          throw new Error('Informe o nome da categoria.');
        }

        const body = {
          nome: draft.nome.trim(),
          tipo: draft.tipo,
        };

        await perform(
          'categories/create',
          'POST',
          body,
          (prev) => ({
            ...prev,
            categories: [
              { ...body, id: uid(), ativo: 1 },
              ...prev.categories,
            ],
          })
        );
      } else if (type === 'simulation') {
        const initial = num(draft.valor_inicial);
        const monthly = num(draft.aporte_mensal);
        const rate = num(draft.taxa_juros_mensal) / 100;
        const months = Math.floor(num(draft.periodo_meses));

        if (
          !draft.nome?.trim() ||
          initial < 0 ||
          monthly < 0 ||
          months < 1 ||
          months > 1200 ||
          rate < -1 ||
          rate > 10
        ) {
          throw new Error(
            'Confira os valores da simulação e o prazo (1 a 1.200 meses).'
          );
        }

        let finalValue = initial;

        for (let i = 0; i < months; i++) {
          finalValue = finalValue * (1 + rate) + monthly;
        }

        const contributed = initial + monthly * months;

        const body = {
          ...draft,
          valor_inicial: String(initial),
          aporte_mensal: String(monthly),
          taxa_juros_mensal: String(num(draft.taxa_juros_mensal)),
          periodo_meses: months,
          valor_final_estimado: finalValue,
          total_aportado: contributed,
          rendimento_estimado: finalValue - contributed,
        };

        await perform(
          'simulations/create',
          'POST',
          body,
          (prev) => ({
            ...prev,
            simulations: [
              {
                ...body,
                id: uid(),
                criado_em: new Date().toISOString(),
              },
              ...prev.simulations,
            ],
          })
        );
      }

      setModal(null);
      setToast('Registro salvo com sucesso.');
    } catch (e) {
      setToast(e.message || 'Não foi possível salvar.');
    } finally {
      setBusy(false);
    }
  };

  const cancelTransaction = async (item) => {
    const doCancel = async () => {
      try {
        await perform(
          'transactions/cancel',
          'POST',
          { id: Number(item.id) },
          (prev) => ({
            ...prev,
            transactions: prev.transactions.map((t) =>
              String(t.id) === String(item.id)
                ? { ...t, status: 'cancelada' }
                : t
            ),
          })
        );

        setToast('Transação cancelada.');
      } catch (e) {
        setToast(e.message);
      }
    };

    if (Platform.OS === 'web') {
      if (window.confirm('Deseja cancelar esta transação?')) {
        doCancel();
      }
    } else {
      Alert.alert(
        'Cancelar transação',
        'Deseja cancelar este registro?',
        [
          { text: 'Voltar', style: 'cancel' },
          {
            text: 'Cancelar transação',
            style: 'destructive',
            onPress: doCancel,
          },
        ]
      );
    }
  };

  const toggleAccount = async (account) => {
    const next = Number(account.ativo) === 1 ? 0 : 1;

    try {
      await perform(
        'accounts/toggle',
        'POST',
        {
          id: Number(account.id),
          ativo: next,
        },
        (prev) => ({
          ...prev,
          accounts: prev.accounts.map((a) =>
            String(a.id) === String(account.id)
              ? { ...a, ativo: next }
              : a
          ),
        })
      );

      setToast(next ? 'Conta reativada.' : 'Conta desativada.');
    } catch (e) {
      setToast(e.message);
    }
  };

  const testApi = async () => {
    try {
      setBusy(true);

      const result = await apiRequest(
        'health',
        'GET',
        null,
        null
      );

      setToast(
        result?.status === 'ok'
          ? 'API encontrada. Servidor respondeu corretamente.'
          : 'A API respondeu, mas verifique a configuração.'
      );
    } catch (e) {
      setToast(e.message);
    } finally {
      setBusy(false);
    }
  };

  if (!ready) {
    return (
      <SafeAreaView style={styles.loading}>
        <ActivityIndicator size="large" color={C.green} />
        <Text style={styles.muted}>Preparando o JABOO...</Text>
      </SafeAreaView>
    );
  }

  if (!user) {
    return (
      <SafeAreaView style={styles.safe}>
        <StatusBar
          barStyle="dark-content"
          backgroundColor={C.beige}
        />

        <AuthScreen
          {...{
            authView,
            setAuthView,
            authName,
            setAuthName,
            authEmail,
            setAuthEmail,
            authPassword,
            setAuthPassword,
            authPassword2,
            setAuthPassword2,
            signInOnline,
            registerOnline,
            enterDemo,
            busy,
            apiUrl,
            setApiUrl,
            testApi,
            toast,
          }}
        />
      </SafeAreaView>
    );
  }

  const screenTitle = {
    home: 'Visão geral',
    transactions: 'Transações',
    accounts: 'Contas',
    planning: 'Planejamento',
    investments: 'Investimentos',
    more: 'Mais opções',
    networth: 'Patrimônio',
    reports: 'Relatórios',
    simulations: 'Simulações',
    categories: 'Categorias',
    settings: 'Configurações',
  }[screen] || 'JABOO';

  const filteredTransactions = data.transactions
    .filter((t) => {
      const matchFilter =
        txFilter === 'todas' ||
        t.tipo === txFilter ||
        t.status === txFilter;

      const q = search.trim().toLowerCase();

      const matchSearch =
        !q ||
        `${t.descricao} ${t.conta_nome || ''} ${t.categoria_nome || ''}`
          .toLowerCase()
          .includes(q);

      return matchFilter && matchSearch;
    })
    .sort((a, b) =>
      String(b.data_competencia || '').localeCompare(
        String(a.data_competencia || '')
      )
    );

  const renderContent = () => {
    if (screen === 'home') {
      return (
        <HomeScreen
          data={data}
          totalIncome={totalIncome}
          totalExpense={totalExpense}
          accountsTotal={accountsTotal}
          netWorth={netWorth}
          showBalance={showBalance}
          setShowBalance={setShowBalance}
          go={setScreen}
          newTransaction={() => openModal('transaction')}
        />
      );
    }

    if (screen === 'transactions') {
      return (
        <TransactionsScreen
          rows={filteredTransactions}
          filter={txFilter}
          setFilter={setTxFilter}
          search={search}
          setSearch={setSearch}
          add={() => openModal('transaction')}
          cancel={cancelTransaction}
          edit={(t) =>
            openModal('transaction', {
              ...t,
              valor: String(t.valor),
              conta_id: String(t.conta_id),
              categoria_id: t.categoria_id
                ? String(t.categoria_id)
                : '',
            })
          }
        />
      );
    }

    if (screen === 'accounts') {
      return (
        <AccountsScreen
          data={data}
          toggle={toggleAccount}
          add={() => openModal('account')}
        />
      );
    }

    if (screen === 'planning') {
      return (
        <PlanningScreen
          data={data}
          addGoal={() => openModal('goal')}
          addBudget={() => openModal('budget')}
          contribute={(g) => openModal('contribution', g)}
        />
      );
    }

    if (screen === 'investments') {
      return (
        <InvestmentsScreen
          data={data}
          add={() => openModal('investment')}
          movement={(i) => openModal('movement', i)}
          evaluate={(i) => openModal('evaluation', i)}
        />
      );
    }

    if (screen === 'networth') {
      return (
        <NetWorthScreen
          data={data}
          netWorth={netWorth}
          accountsTotal={netWorthAccounts}
          investmentTotal={investmentTotal}
        />
      );
    }

    if (screen === 'reports') {
      return (
        <ReportsScreen
          data={data}
          totalIncome={totalIncome}
          totalExpense={totalExpense}
        />
      );
    }

    if (screen === 'simulations') {
      return (
        <SimulationsScreen
          data={data}
          add={() => openModal('simulation')}
        />
      );
    }

    if (screen === 'categories') {
      return (
        <CategoriesScreen
          data={data}
          add={() => openModal('category')}
        />
      );
    }

    if (screen === 'settings') {
      return (
        <SettingsScreen
          user={user}
          mode={mode}
          apiUrl={apiUrl}
          setApiUrl={setApiUrl}
          testApi={testApi}
          refresh={async () => {
            try {
              setBusy(true);
              await refreshRemote();
              setToast('Dados atualizados.');
            } catch (e) {
              setToast(e.message);
            } finally {
              setBusy(false);
            }
          }}
          signOut={signOut}
          openApi={() => openModal('api')}
        />
      );
    }

    return <MoreScreen go={setScreen} />;
  };

  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar
        barStyle="dark-content"
        backgroundColor={C.beige}
      />

      <View style={styles.appHeader}>
        <View style={styles.brandRow}>
          <Image
            source={require('./assets/jabuti.png')}
            style={styles.mascot}
            resizeMode="contain"
          />

          <View>
            <Text style={styles.brand}>JABOO</Text>
            <Text style={styles.brandSub}>
              ORGANIZAÇÃO FINANCEIRA
            </Text>
          </View>
        </View>

        <Pressable
          onPress={() => setScreen('settings')}
          style={styles.avatar}
        >
          <Text style={styles.avatarText}>
            {(user.nome || 'U').slice(0, 1).toUpperCase()}
          </Text>
        </Pressable>
      </View>

      <View style={styles.pageHeading}>
        <View>
          <Text style={styles.pageTitle}>{screenTitle}</Text>
          <Text style={styles.pageSubtitle}>
            {mode === 'demo'
              ? 'Modo demonstração · dados locais'
              : 'Conectado à sua conta JABOO'}
          </Text>
        </View>

        {screen === 'transactions' || screen === 'home' ? (
          <Pressable
            style={styles.headerAdd}
            onPress={() => openModal('transaction')}
          >
            <Icon name="plus" color={C.white} size={18} />
          </Pressable>
        ) : null}
      </View>

      <View style={styles.content}>{renderContent()}</View>

      <BottomBar
        screen={screen}
        setScreen={setScreen}
      />

      {toast ? (
        <View style={styles.toast}>
          <Icon
            name="information-outline"
            color={C.white}
            size={17}
          />

          <Text style={styles.toastText}>{toast}</Text>

          <Pressable onPress={() => setToast('')}>
            <Icon name="close" color={C.white} size={17} />
          </Pressable>
        </View>
      ) : null}

      <FormModal
        visible={!!modal}
        type={modal?.type}
        draft={draft}
        setValue={setValue}
        onClose={() => setModal(null)}
        onSave={saveModal}
        busy={busy}
        data={data}
      />

      {busy ? (
        <View style={styles.busyOverlay}>
          <ActivityIndicator size="large" color={C.green} />
        </View>
      ) : null}
    </SafeAreaView>
  );
}

function AuthScreen(p) {
  return (
    <ScrollView
      contentContainerStyle={styles.authContainer}
      keyboardShouldPersistTaps="handled"
    >
      <View style={styles.authBrand}>
        <Image
          source={require('./assets/jabuti.png')}
          style={styles.authMascot}
          resizeMode="contain"
        />

        <Text style={styles.authLogo}>JABOO</Text>
        <Text style={styles.authTag}>
          Sua vida financeira em ordem.
        </Text>
      </View>

      <View style={styles.authCard}>
        <View style={styles.authTabs}>
          <Pressable
            onPress={() => p.setAuthView('login')}
            style={[
              styles.authTab,
              p.authView === 'login' && styles.authTabActive,
            ]}
          >
            <Text
              style={[
                styles.authTabText,
                p.authView === 'login' && styles.authTabTextActive,
              ]}
            >
              Entrar
            </Text>
          </Pressable>

          <Pressable
            onPress={() => p.setAuthView('register')}
            style={[
              styles.authTab,
              p.authView === 'register' && styles.authTabActive,
            ]}
          >
            <Text
              style={[
                styles.authTabText,
                p.authView === 'register' && styles.authTabTextActive,
              ]}
            >
              Criar conta
            </Text>
          </Pressable>
        </View>

        <Text style={styles.authTitle}>
          {p.authView === 'login'
            ? 'Bem-vindo de volta'
            : 'Crie sua conta JABOO'}
        </Text>

        <Text style={styles.authDescription}>
          Acesse para organizar receitas, despesas, contas e objetivos.
        </Text>

        {p.authView === 'register' ? (
          <Field
            label="Nome"
            value={p.authName}
            onChangeText={p.setAuthName}
            placeholder="Seu nome"
          />
        ) : null}

        <Field
          label="E-mail"
          value={p.authEmail}
          onChangeText={p.setAuthEmail}
          placeholder="seuemail@exemplo.com"
          keyboardType="email-address"
          autoCapitalize="none"
        />

        <Field
          label="Senha"
          value={p.authPassword}
          onChangeText={p.setAuthPassword}
          placeholder="Mínimo de 8 caracteres"
          secureTextEntry
        />

        {p.authView === 'register' ? (
          <Field
            label="Confirmar senha"
            value={p.authPassword2}
            onChangeText={p.setAuthPassword2}
            placeholder="Repita a senha"
            secureTextEntry
          />
        ) : null}

        <Button
          title={
            p.authView === 'login'
              ? 'Entrar na minha conta'
              : 'Criar conta'
          }
          icon="login"
          onPress={
            p.authView === 'login'
              ? p.signInOnline
              : p.registerOnline
          }
          disabled={p.busy}
        />

        <View style={styles.authDivider}>
          <View style={styles.authLine} />
          <Text style={styles.authOr}>ou</Text>
          <View style={styles.authLine} />
        </View>

        {p.toast ? (
          <View style={styles.authMessage}>
            <Text style={styles.authMessageText}>
              {p.toast}
            </Text>
          </View>
        ) : null}

        <Button
          title="Acessar demonstração"
          variant="secondary"
          icon="monitor-dashboard"
          onPress={() => p.enterDemo(false)}
        />

        <Text style={styles.authFoot}>
          A demonstração usa informações fictícias e fica salva somente
          neste dispositivo. Para acessar seus dados reais, configure a
          API do servidor.
        </Text>

        <View style={styles.authApiBox}>
          <Text style={styles.label}>
            Endereço da API PHP (opcional)
          </Text>

          <TextInput
            value={p.apiUrl}
            onChangeText={p.setApiUrl}
            placeholder="https://seudominio.com/Jaboo/api/index.php"
            placeholderTextColor="#9AA39B"
            autoCapitalize="none"
            style={styles.input}
          />

          <Text style={styles.authFoot}>
            Configure este endereço para entrar com sua conta real.
            Sem ele, use a demonstração.
          </Text>

          <Pressable
            onPress={p.testApi}
            style={styles.configureLink}
          >
            <Text style={styles.linkText}>
              Testar conexão com a API
            </Text>
          </Pressable>
        </View>
      </View>
    </ScrollView>
  );
}

function HomeScreen(p) {
  const recent = [...p.data.transactions]
    .sort((a, b) =>
      String(b.data_competencia || '').localeCompare(
        String(a.data_competencia || '')
      )
    )
    .slice(0, 4);

  return (
    <ScrollView
      contentContainerStyle={styles.scrollContent}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.welcomeRow}>
        <View>
          <Text style={styles.welcomeTitle}>
            Seu resumo financeiro
          </Text>

          <Text style={styles.muted}>
            Acompanhe seu mês em um só lugar.
          </Text>
        </View>

        <Pressable
          onPress={() => p.setShowBalance(!p.showBalance)}
          style={styles.eyeButton}
        >
          <Icon
            name={
              p.showBalance
                ? 'eye-outline'
                : 'eye-off-outline'
            }
            color={C.green}
          />
        </Pressable>
      </View>

      <Card style={styles.heroCard}>
        <Text style={styles.heroLabel}>
          PATRIMÔNIO ACOMPANHADO
        </Text>

        <Text style={styles.heroValue}>
          {p.showBalance ? money(p.netWorth) : 'R$ ••••••'}
        </Text>

        <View style={styles.heroFooter}>
          <View>
            <Text style={styles.heroMiniLabel}>Contas ativas</Text>
            <Text style={styles.heroMiniValue}>
              {p.showBalance
                ? money(p.accountsTotal)
                : 'R$ ••••••'}
            </Text>
          </View>

          <View>
            <Text style={styles.heroMiniLabel}>Investimentos</Text>
            <Text style={styles.heroMiniValue}>
              {p.showBalance
                ? money(
                    p.data.investments
                      .filter((i) => Number(i.ativo) === 1)
                      .reduce(
                        (s, i) => s + num(i.valor_atual),
                        0
                      )
                  )
                : 'R$ ••••••'}
            </Text>
          </View>
        </View>
      </Card>

      <View style={styles.statGrid}>
        <Stat
          label="Receitas do mês"
          value={
            p.showBalance
              ? money(p.totalIncome)
              : 'R$ ••••••'
          }
          icon="trending-up"
          accent={C.green}
        />

        <Stat
          label="Despesas do mês"
          value={
            p.showBalance
              ? money(p.totalExpense)
              : 'R$ ••••••'
          }
          icon="trending-down"
          accent={C.red}
        />
      </View>

      <View style={styles.disclaimer}>
        <Icon
          name="shield-check-outline"
          color={C.green}
          size={17}
        />

        <Text style={styles.disclaimerText}>
          O JABOO organiza registros financeiros. Ele não realiza
          pagamentos nem transferências bancárias.
        </Text>
      </View>

      <View style={styles.quickActions}>
        <Pressable
          onPress={p.newTransaction}
          style={styles.quickAction}
        >
          <View style={styles.quickIcon}>
            <Icon name="plus" color={C.green} size={20} />
          </View>
          <Text style={styles.quickText}>Nova transação</Text>
        </Pressable>

        <Pressable
          onPress={() => p.go('accounts')}
          style={styles.quickAction}
        >
          <View style={styles.quickIcon}>
            <Icon
              name="wallet-outline"
              color={C.green}
              size={20}
            />
          </View>
          <Text style={styles.quickText}>Minhas contas</Text>
        </Pressable>

        <Pressable
          onPress={() => p.go('planning')}
          style={styles.quickAction}
        >
          <View style={styles.quickIcon}>
            <Icon name="target" color={C.green} size={20} />
          </View>
          <Text style={styles.quickText}>Metas</Text>
        </Pressable>

        <Pressable
          onPress={() => p.go('reports')}
          style={styles.quickAction}
        >
          <View style={styles.quickIcon}>
            <Icon
              name="chart-box-outline"
              color={C.green}
              size={20}
            />
          </View>
          <Text style={styles.quickText}>Relatórios</Text>
        </Pressable>
      </View>

      <SectionTitle
        title="Movimentações recentes"
        action="Ver todas"
        onAction={() => p.go('transactions')}
      />

      <Card>
        {recent.length ? (
          recent.map((t, i) => (
            <TransactionRow
              key={t.id}
              item={t}
              last={i === recent.length - 1}
            />
          ))
        ) : (
          <Empty text="Ainda não há transações cadastradas." />
        )}
      </Card>

      <SectionTitle
        title="Acompanhe seus objetivos"
        action="Ver metas"
        onAction={() => p.go('planning')}
      />

      {p.data.goals.slice(0, 2).map((g) => (
        <GoalCard key={g.id} goal={g} />
      ))}
    </ScrollView>
  );
}

function TransactionRow({ item, last, onCancel, onEdit }) {
  const income = item.tipo === 'receita';

  return (
    <View
      style={[
        styles.transactionRow,
        !last && styles.rowBorder,
      ]}
    >
      <View
        style={[
          styles.transactionIcon,
          {
            backgroundColor: income
              ? C.paleGreen
              : C.paleRed,
          },
        ]}
      >
        <Icon
          name={
            income
              ? 'arrow-bottom-left'
              : 'arrow-top-right'
          }
          color={income ? C.green : C.red}
          size={18}
        />
      </View>

      <View style={styles.transactionMain}>
        <Text
          style={styles.transactionName}
          numberOfLines={1}
        >
          {item.descricao || 'Transação'}
        </Text>

        <Text style={styles.transactionMeta}>
          {item.categoria_nome || 'Sem categoria'} ·{' '}
          {brDate(item.data_competencia)}
        </Text>

        <View style={styles.rowBadges}>
          <StatusPill status={item.status} />
        </View>
      </View>

      <View style={styles.transactionRight}>
        <Text
          style={[
            styles.transactionValue,
            { color: income ? C.green : C.text },
          ]}
        >
          {income ? '+' : '−'}
          {money(item.valor)}
        </Text>

        {onEdit || onCancel ? (
          <View style={styles.rowActions}>
            {onEdit ? (
              <Pressable onPress={onEdit}>
                <Icon
                  name="pencil-outline"
                  size={16}
                  color={C.muted}
                />
              </Pressable>
            ) : null}

            {onCancel && item.status !== 'cancelada' ? (
              <Pressable onPress={onCancel}>
                <Icon
                  name="close-circle-outline"
                  size={17}
                  color={C.red}
                />
              </Pressable>
            ) : null}
          </View>
        ) : null}
      </View>
    </View>
  );
}

function StatusPill({ status }) {
  const map = {
    efetivada: ['Efetivada', C.paleGreen, C.green],
    pendente: ['Pendente', '#F7F0DD', '#8A6B28'],
    cancelada: ['Cancelada', C.paleRed, C.red],
  };

  const [label, bg, fg] =
    map[status] || [status || '—', C.light, C.muted];

  return (
    <View
      style={[
        styles.statusPill,
        { backgroundColor: bg },
      ]}
    >
      <Text
        style={[
          styles.statusText,
          { color: fg },
        ]}
      >
        {label}
      </Text>
    </View>
  );
}

function TransactionsScreen(p) {
  return (
    <View style={styles.flex1}>
      <View style={styles.screenToolbar}>
        <TextInput
          value={p.search}
          onChangeText={p.setSearch}
          placeholder="Buscar movimentação"
          placeholderTextColor="#9AA39B"
          style={styles.searchInput}
        />
        <Icon name="magnify" color={C.muted} size={20} />
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filterRow}
      >
        {[
          ['todas', 'Todas'],
          ['receita', 'Receitas'],
          ['despesa', 'Despesas'],
          ['pendente', 'Pendentes'],
          ['efetivada', 'Efetivadas'],
        ].map(([value, label]) => (
          <Pressable
            key={value}
            onPress={() => p.setFilter(value)}
            style={[
              styles.filterChip,
              p.filter === value && styles.filterChipActive,
            ]}
          >
            <Text
              style={[
                styles.filterText,
                p.filter === value && styles.filterTextActive,
              ]}
            >
              {label}
            </Text>
          </Pressable>
        ))}
      </ScrollView>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {p.rows.length ? (
          <Card>
            {p.rows.map((t, i) => (
              <TransactionRow
                key={t.id}
                item={t}
                last={i === p.rows.length - 1}
                onCancel={() => p.cancel(t)}
                onEdit={
                  t.status !== 'cancelada'
                    ? () => p.edit(t)
                    : null
                }
              />
            ))}
          </Card>
        ) : (
          <Empty text="Nenhuma transação encontrada com esses filtros." />
        )}
      </ScrollView>

      <View style={styles.bottomAction}>
        <Button
          title="Nova transação"
          icon="plus"
          onPress={p.add}
        />
      </View>
    </View>
  );
}

function AccountsScreen(p) {
  const active = p.data.accounts.filter(
    (a) => Number(a.ativo) === 1
  );

  return (
    <ScrollView contentContainerStyle={styles.scrollContent}>
      <View style={styles.pageActions}>
        <Text style={styles.muted}>
          {active.length} contas ativas
        </Text>

        <Button
          title="Adicionar"
          icon="plus"
          small
          onPress={p.add}
        />
      </View>

      {p.data.accounts.length ? (
        p.data.accounts.map((a) => {
          const tx = p.data.transactions.filter(
            (t) =>
              String(t.conta_id) === String(a.id) &&
              t.status === 'efetivada'
          );

          const balance =
            num(a.saldo_inicial) +
            tx.reduce(
              (s, t) =>
                s +
                (t.tipo === 'receita'
                  ? num(t.valor)
                  : -num(t.valor)),
              0
            );

          return (
            <Card key={a.id}>
              <View style={styles.accountTop}>
                <View style={styles.accountIcon}>
                  <Icon
                    name={
                      a.tipo === 'dinheiro'
                        ? 'cash'
                        : a.tipo === 'carteira_digital'
                          ? 'cellphone'
                          : 'bank-outline'
                    }
                    size={22}
                    color={C.green}
                  />
                </View>

                <View style={styles.flex1}>
                  <Text style={styles.cardTitle}>{a.nome}</Text>
                  <Text style={styles.muted}>
                    {a.instituicao || accountType(a.tipo)}
                  </Text>
                </View>

                <StatusPill
                  status={
                    Number(a.ativo) === 1
                      ? 'efetivada'
                      : 'cancelada'
                  }
                />
              </View>

              <Text style={styles.accountBalance}>
                {money(balance)}
              </Text>

              <Text style={styles.mutedSmall}>
                Saldo atual calculado com lançamentos efetivados
              </Text>

              <View style={styles.cardFooter}>
                <Text style={styles.mutedSmall}>
                  {Number(a.incluir_no_patrimonio) === 1
                    ? 'Incluída no patrimônio'
                    : 'Fora do patrimônio'}
                </Text>

                <Button
                  title={
                    Number(a.ativo) === 1
                      ? 'Desativar'
                      : 'Reativar'
                  }
                  small
                  variant="secondary"
                  onPress={() => p.toggle(a)}
                />
              </View>
            </Card>
          );
        })
      ) : (
        <Empty
          text="Você ainda não cadastrou contas."
          action="Adicionar primeira conta"
          onAction={p.add}
        />
      )}
    </ScrollView>
  );
}

function PlanningScreen(p) {
  const currentMonth = Number(today().slice(5, 7));
  const currentYear = Number(today().slice(0, 4));

  return (
    <ScrollView contentContainerStyle={styles.scrollContent}>
      <SectionTitle
        title="Metas financeiras"
        action="Nova meta"
        onAction={p.addGoal}
      />

      {p.data.goals.length ? (
        p.data.goals.map((g) => (
          <GoalCard
            key={g.id}
            goal={g}
            action={() => p.contribute(g)}
          />
        ))
      ) : (
        <Empty
          text="Nenhuma meta cadastrada."
          action="Criar meta"
          onAction={p.addGoal}
        />
      )}

      <SectionTitle
        title="Orçamentos do mês"
        action="Novo orçamento"
        onAction={p.addBudget}
      />

      {p.data.budgets
        .filter(
          (b) =>
            Number(b.ativo ?? 1) === 1 &&
            Number(b.mes) === currentMonth &&
            Number(b.ano) === currentYear
        )
        .map((b) => {
          const spend = p.data.transactions
            .filter(
              (t) =>
                t.tipo === 'despesa' &&
                t.status === 'efetivada' &&
                String(t.categoria_id) === String(b.categoria_id) &&
                monthKey(t.data_competencia) === monthKey()
            )
            .reduce((s, t) => s + num(t.valor), 0);

          return (
            <Card key={b.id}>
              <Text style={styles.cardTitle}>{b.nome}</Text>

              <View style={styles.budgetNumbers}>
                <Text style={styles.budgetSpend}>
                  {money(spend)}
                </Text>

                <Text style={styles.muted}>
                  de {money(b.valor_limite)}
                </Text>
              </View>

              <Progress
                value={spend}
                total={b.valor_limite}
                color={
                  spend >= num(b.valor_limite)
                    ? C.red
                    : C.green
                }
              />

              <Text style={styles.mutedSmall}>
                {Math.round(
                  num(b.valor_limite)
                    ? (spend / num(b.valor_limite)) * 100
                    : 0
                )}
                % utilizado · limite restante{' '}
                {money(Math.max(0, num(b.valor_limite) - spend))}
              </Text>
            </Card>
          );
        })}

      {p.data.budgets.filter(
        (b) =>
          Number(b.ativo ?? 1) === 1 &&
          (Number(b.mes) !== currentMonth ||
            Number(b.ano) !== currentYear)
      ).length ? (
        <Text style={styles.mutedSmall}>
          Há orçamentos cadastrados para outros períodos.
        </Text>
      ) : null}
    </ScrollView>
  );
}

function GoalCard({ goal, action }) {
  const current = num(goal.valor_atual);
  const target = num(goal.valor_objetivo);
  const percent =
    target > 0
      ? Math.min(100, (current / target) * 100)
      : 0;

  return (
    <Card>
      <View style={styles.goalHeading}>
        <View style={styles.goalIcon}>
          <Icon name="target" color={C.green} size={21} />
        </View>

        <View style={styles.flex1}>
          <Text style={styles.cardTitle}>{goal.nome}</Text>
          <Text style={styles.mutedSmall}>
            {goal.data_limite
              ? `Prazo: ${brDate(goal.data_limite)}`
              : 'Sem prazo definido'}
          </Text>
        </View>

        <Text style={styles.percentText}>
          {percent.toFixed(0)}%
        </Text>
      </View>

      <Progress value={current} total={target} />

      <View style={styles.goalNumbers}>
        <Text style={styles.goalCurrent}>{money(current)}</Text>
        <Text style={styles.muted}>de {money(target)}</Text>
      </View>

      {goal.status !== 'concluida' && action ? (
        <View style={styles.goalAction}>
          <Button
            title="Registrar aporte"
            icon="plus"
            small
            variant="secondary"
            onPress={action}
          />
        </View>
      ) : null}
    </Card>
  );
}

function InvestmentsScreen(p) {
  const active = p.data.investments.filter(
    (i) => Number(i.ativo ?? 1) === 1
  );

  const invested = active.reduce(
    (s, i) => s + num(i.valor_investido),
    0
  );

  const current = active.reduce(
    (s, i) => s + num(i.valor_atual),
    0
  );

  return (
    <ScrollView contentContainerStyle={styles.scrollContent}>
      <View style={styles.pageActions}>
        <Text style={styles.muted}>
          {active.length} investimentos ativos
        </Text>

        <Button
          title="Adicionar"
          icon="plus"
          small
          onPress={p.add}
        />
      </View>

      <View style={styles.statGrid}>
        <Stat
          label="Valor investido"
          value={money(invested)}
          icon="cash-minus"
        />

        <Stat
          label="Valor atual"
          value={money(current)}
          icon="chart-line"
          accent={C.gold}
        />
      </View>

      {p.data.investments.length ? (
        p.data.investments.map((i) => (
          <Card key={i.id}>
            <View style={styles.accountTop}>
              <View style={styles.accountIcon}>
                <Icon
                  name="chart-line-variant"
                  size={22}
                  color={C.green}
                />
              </View>

              <View style={styles.flex1}>
                <Text style={styles.cardTitle}>{i.nome}</Text>
                <Text style={styles.muted}>
                  {investmentType(i.tipo)}
                  {i.ticker ? ` · ${i.ticker}` : ''}
                </Text>
              </View>

              <StatusPill
                status={
                  Number(i.ativo ?? 1) === 1
                    ? 'efetivada'
                    : 'cancelada'
                }
              />
            </View>

            <View style={styles.investmentNumbers}>
              <View>
                <Text style={styles.mutedSmall}>Investido</Text>
                <Text style={styles.cardTitle}>
                  {money(i.valor_investido)}
                </Text>
              </View>

              <View>
                <Text style={styles.mutedSmall}>Valor atual</Text>
                <Text style={styles.cardTitle}>
                  {money(i.valor_atual)}
                </Text>
              </View>
            </View>

            {Number(i.ativo ?? 1) === 1 ? (
              <View style={styles.investmentActions}>
                <Button
                  title="Movimentar"
                  variant="secondary"
                  small
                  onPress={() => p.movement(i)}
                />

                <Button
                  title="Avaliar"
                  variant="secondary"
                  small
                  onPress={() => p.evaluate(i)}
                />
              </View>
            ) : null}
          </Card>
        ))
      ) : (
        <Empty
          text="Nenhum investimento cadastrado."
          action="Adicionar investimento"
          onAction={p.add}
        />
      )}
    </ScrollView>
  );
}

function NetWorthScreen(p) {
  const includedAccounts = p.data.accounts.filter(
    (a) =>
      Number(a.ativo) === 1 &&
      Number(a.incluir_no_patrimonio ?? 1) === 1
  );

  return (
    <ScrollView contentContainerStyle={styles.scrollContent}>
      <Card style={styles.heroCard}>
        <Text style={styles.heroLabel}>PATRIMÔNIO TOTAL</Text>
        <Text style={styles.heroValue}>{money(p.netWorth)}</Text>
        <Text style={styles.heroMiniLabel}>
          Saldos das contas incluídas + valor atual dos investimentos ativos
        </Text>
      </Card>

      <View style={styles.statGrid}>
        <Stat
          label="Contas"
          value={money(p.accountsTotal)}
          icon="wallet-outline"
        />

        <Stat
          label="Investimentos"
          value={money(p.investmentTotal)}
          icon="chart-line"
          accent={C.gold}
        />
      </View>

      <Card>
        <SectionTitle title="Composição" />

        <Composition
          label="Contas"
          value={p.accountsTotal}
          total={p.netWorth}
          color={C.green}
        />

        <Composition
          label="Investimentos"
          value={p.investmentTotal}
          total={p.netWorth}
          color={C.gold}
        />
      </Card>

      <SectionTitle title="Contas consideradas" />

      {includedAccounts.map((a) => (
        <Card key={a.id}>
          <Text style={styles.cardTitle}>{a.nome}</Text>
          <Text style={styles.muted}>
            {accountType(a.tipo)} · saldo inicial {money(a.saldo_inicial)}
          </Text>
        </Card>
      ))}
    </ScrollView>
  );
}

function Composition({ label, value, total, color }) {
  return (
    <View style={{ marginTop: 12 }}>
      <View style={styles.budgetNumbers}>
        <Text style={styles.cardTitle}>{label}</Text>

        <Text style={styles.cardTitle}>
          {money(value)} ·{' '}
          {total > 0
            ? (value / total * 100).toFixed(1)
            : '0,0'}
          %
        </Text>
      </View>

      <Progress value={value} total={total} color={color} />
    </View>
  );
}

function ReportsScreen(p) {
  const expenses = p.data.transactions.filter(
    (t) =>
      t.status === 'efetivada' &&
      t.tipo === 'despesa' &&
      monthKey(t.data_competencia) === monthKey()
  );

  const cats = {};

  expenses.forEach((t) => {
    const label = t.categoria_nome || 'Sem categoria';
    cats[label] = (cats[label] || 0) + num(t.valor);
  });

  return (
    <ScrollView contentContainerStyle={styles.scrollContent}>
      <Text style={styles.muted}>
        Resumo de{' '}
        {new Date().toLocaleDateString('pt-BR', {
          month: 'long',
          year: 'numeric',
        })}
      </Text>

      <View style={styles.statGrid}>
        <Stat
          label="Receitas"
          value={money(p.totalIncome)}
          icon="trending-up"
        />

        <Stat
          label="Despesas"
          value={money(p.totalExpense)}
          icon="trending-down"
          accent={C.red}
        />
      </View>

      <Card>
        <Text style={styles.cardTitle}>Resultado do mês</Text>

        <Text
          style={[
            styles.reportResult,
            {
              color:
                p.totalIncome - p.totalExpense >= 0
                  ? C.green
                  : C.red,
            },
          ]}
        >
          {money(p.totalIncome - p.totalExpense)}
        </Text>

        <Text style={styles.mutedSmall}>
          Receitas efetivadas menos despesas efetivadas
        </Text>
      </Card>

      <SectionTitle title="Despesas por categoria" />

      {Object.keys(cats).length ? (
        Object.entries(cats)
          .sort((a, b) => b[1] - a[1])
          .map(([label, value]) => (
            <Card key={label}>
              <View style={styles.budgetNumbers}>
                <Text style={styles.cardTitle}>{label}</Text>
                <Text style={styles.cardTitle}>{money(value)}</Text>
              </View>

              <Progress
                value={value}
                total={p.totalExpense}
                color={C.red}
              />
            </Card>
          ))
      ) : (
        <Empty text="Ainda não há despesas efetivadas neste mês." />
      )}
    </ScrollView>
  );
}

function SimulationsScreen(p) {
  return (
    <ScrollView contentContainerStyle={styles.scrollContent}>
      <Card>
        <Text style={styles.cardTitle}>
          Projeção de juros compostos
        </Text>

        <Text style={styles.muted}>
          Faça uma estimativa com valor inicial, aporte mensal, taxa e prazo.
          A simulação não altera suas contas ou investimentos.
        </Text>

        <Button
          title="Nova simulação"
          icon="calculator-variant-outline"
          onPress={p.add}
        />
      </Card>

      {p.data.simulations.map((s) => (
        <Card key={s.id}>
          <Text style={styles.cardTitle}>{s.nome}</Text>

          <Text style={styles.mutedSmall}>
            {s.periodo_meses} meses · taxa mensal {s.taxa_juros_mensal}%
          </Text>

          <Text style={styles.simulationValue}>
            {money(s.valor_final_estimado)}
          </Text>

          <View style={styles.budgetNumbers}>
            <Text style={styles.muted}>Total aportado</Text>
            <Text style={styles.cardTitle}>
              {money(s.total_aportado)}
            </Text>
          </View>

          <View style={styles.budgetNumbers}>
            <Text style={styles.muted}>Rendimento estimado</Text>
            <Text style={styles.cardTitle}>
              {money(s.rendimento_estimado)}
            </Text>
          </View>
        </Card>
      ))}
    </ScrollView>
  );
}

function CategoriesScreen(p) {
  const active = p.data.categories.filter(
    (c) => Number(c.ativo ?? 1) === 1
  );

  return (
    <ScrollView contentContainerStyle={styles.scrollContent}>
      <View style={styles.pageActions}>
        <Text style={styles.muted}>
          {active.length} categorias ativas
        </Text>

        <Button
          title="Adicionar"
          icon="plus"
          small
          onPress={p.add}
        />
      </View>

      {active.map((c) => (
        <Card key={c.id}>
          <View style={styles.accountTop}>
            <View
              style={[
                styles.transactionIcon,
                {
                  backgroundColor:
                    c.tipo === 'receita'
                      ? C.paleGreen
                      : C.paleRed,
                },
              ]}
            >
              <Icon
                name={
                  c.tipo === 'receita'
                    ? 'arrow-down-left'
                    : 'arrow-up-right'
                }
                color={c.tipo === 'receita' ? C.green : C.red}
              />
            </View>

            <View style={styles.flex1}>
              <Text style={styles.cardTitle}>{c.nome}</Text>
              <Text style={styles.mutedSmall}>
                {c.tipo === 'receita' ? 'Receita' : 'Despesa'}
              </Text>
            </View>
          </View>
        </Card>
      ))}
    </ScrollView>
  );
}

function MoreScreen(p) {
  const links = [
    {
      id: 'investments',
      title: 'Investimentos',
      sub: 'Acompanhe sua carteira',
      icon: 'chart-line',
    },
    {
      id: 'networth',
      title: 'Patrimônio',
      sub: 'Veja a composição do seu patrimônio',
      icon: 'bank-transfer',
    },
    {
      id: 'reports',
      title: 'Relatórios',
      sub: 'Analise receitas e despesas',
      icon: 'chart-box-outline',
    },
    {
      id: 'simulations',
      title: 'Simulações',
      sub: 'Projete possibilidades',
      icon: 'calculator-variant-outline',
    },
    {
      id: 'categories',
      title: 'Categorias',
      sub: 'Consulte suas categorias',
      icon: 'shape-outline',
    },
    {
      id: 'settings',
      title: 'Configurações',
      sub: 'Conta e conexão com o servidor',
      icon: 'cog-outline',
    },
  ];

  return (
    <ScrollView contentContainerStyle={styles.scrollContent}>
      {links.map((l) => (
        <Pressable
          key={l.id}
          onPress={() => p.go(l.id)}
          style={styles.moreItem}
        >
          <View style={styles.moreIcon}>
            <Icon
              name={l.icon}
              color={C.green}
              size={21}
            />
          </View>

          <View style={styles.flex1}>
            <Text style={styles.cardTitle}>{l.title}</Text>
            <Text style={styles.mutedSmall}>{l.sub}</Text>
          </View>

          <Icon
            name="chevron-right"
            color={C.muted}
            size={20}
          />
        </Pressable>
      ))}
    </ScrollView>
  );
}

function SettingsScreen(p) {
  const [url, setUrl] = useState(p.apiUrl);

  return (
    <ScrollView contentContainerStyle={styles.scrollContent}>
      <Card>
        <Text style={styles.cardTitle}>Sua conta</Text>

        <Text style={styles.settingsName}>
          {p.user.nome}
        </Text>

        <Text style={styles.muted}>{p.user.email}</Text>

        <View style={styles.settingsStatus}>
          <Text style={styles.muted}>Modo de operação</Text>

          <StatusPill
            status={
              p.mode === 'online'
                ? 'efetivada'
                : 'pendente'
            }
          />
        </View>

        <Text style={styles.mutedSmall}>
          {p.mode === 'online'
            ? 'Os dados são consultados na API do servidor.'
            : 'Os dados são demonstrativos e ficam salvos localmente.'}
        </Text>
      </Card>

      <Card>
        <Text style={styles.cardTitle}>
          Conexão com o JABOO Web
        </Text>

        <Text style={styles.mutedSmall}>
          Cole o endereço completo do arquivo API PHP publicado
          no seu servidor. Exemplo:
          https://seudominio.com/Jaboo/api/index.php
        </Text>

        <Field
          label="Endereço da API"
          value={url}
          onChangeText={setUrl}
          placeholder="https://seudominio.com/Jaboo/api/index.php"
          autoCapitalize="none"
        />

        <Button
          title="Salvar endereço"
          icon="content-save-outline"
          onPress={() => p.setApiUrl(url.trim())}
        />

        <View style={{ height: 10 }} />

        <Button
          title="Testar API"
          variant="secondary"
          icon="lan-connect"
          onPress={p.testApi}
        />
      </Card>

      {p.mode === 'online' ? (
        <Button
          title="Atualizar dados do servidor"
          variant="secondary"
          icon="sync"
          onPress={p.refresh}
        />
      ) : null}

      <Button
        title="Sair da conta"
        variant="danger"
        icon="logout"
        onPress={p.signOut}
      />
    </ScrollView>
  );
}

function BottomBar(p) {
  const tabs = [
    {
      id: 'home',
      label: 'Início',
      icon: 'home-outline',
    },
    {
      id: 'transactions',
      label: 'Transações',
      icon: 'swap-horizontal',
    },
    {
      id: 'accounts',
      label: 'Contas',
      icon: 'wallet-outline',
    },
    {
      id: 'planning',
      label: 'Planejar',
      icon: 'target',
    },
    {
      id: 'more',
      label: 'Mais',
      icon: 'view-grid-outline',
    },
  ];

  return (
    <View style={styles.bottomBar}>
      {tabs.map((t) => (
        <Pressable
          key={t.id}
          onPress={() => p.setScreen(t.id)}
          style={styles.tab}
        >
          <Icon
            name={t.icon}
            size={21}
            color={p.screen === t.id ? C.green : C.muted}
          />

          <Text
            style={[
              styles.tabText,
              p.screen === t.id && styles.tabTextActive,
            ]}
          >
            {t.label}
          </Text>

          {p.screen === t.id ? (
            <View style={styles.tabActiveDot} />
          ) : null}
        </Pressable>
      ))}
    </View>
  );
}

function Empty({ text, action, onAction }) {
  return (
    <View style={styles.empty}>
      <Icon
        name="text-box-search-outline"
        size={30}
        color="#AAB3AA"
      />

      <Text style={styles.emptyText}>{text}</Text>

      {action ? (
        <Button
          title={action}
          variant="secondary"
          small
          onPress={onAction}
        />
      ) : null}
    </View>
  );
}

function FormModal(p) {
  if (!p.visible) return null;

  const { type, draft, setValue, data } = p;

  const title = {
    api: 'Configurar API',
    category: 'Nova categoria',
    movement: 'Registrar movimentação',
    evaluation: 'Atualizar avaliação',
    transaction: 'Nova transação',
    account: 'Nova conta',
    goal: 'Nova meta',
    contribution: 'Registrar aporte',
    budget: 'Novo orçamento',
    investment: 'Novo investimento',
    simulation: 'Nova simulação',
  }[type] || 'JABOO';

  const is = (name) => (
    <Field
      label={name}
      value={String(draft[name] ?? '')}
      onChangeText={(v) => setValue(name, v)}
    />
  );

  const amount = (name, label) => (
    <Field
      label={label}
      value={String(draft[name] ?? '')}
      onChangeText={(v) => setValue(name, v)}
      keyboardType="decimal-pad"
      placeholder="0,00"
    />
  );

  const choices = (name, label, opts) => (
    <SelectChips
      label={label}
      options={opts}
      value={draft[name]}
      onChange={(v) => setValue(name, v)}
    />
  );

  const categories = data.categories.filter(
    (c) =>
      Number(c.ativo ?? 1) === 1 &&
      (type !== 'transaction' || c.tipo === draft.tipo)
  );

  return (
    <Modal
      visible={p.visible}
      transparent
      animationType="slide"
      onRequestClose={p.onClose}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.modalOverlay}
      >
        <View style={styles.modalSheet}>
          <View style={styles.modalHeader}>
            <Text style={styles.modalTitle}>{title}</Text>

            <Pressable
              onPress={p.onClose}
              style={styles.modalClose}
            >
              <Icon
                name="close"
                size={21}
                color={C.text}
              />
            </Pressable>
          </View>

          <ScrollView
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={styles.modalBody}
          >
            {type === 'api' ? (
              <>
                {is('apiUrl')}
                <Text style={styles.mutedSmall}>
                  Use o endereço completo do endpoint PHP.
                  Exemplo: https://seudominio.com/Jaboo/api/index.php
                </Text>
              </>
            ) : null}

            {type === 'transaction' ? (
              <>
                {is('descricao')}

                {choices('tipo', 'Tipo', [
                  { value: 'despesa', label: 'Despesa' },
                  { value: 'receita', label: 'Receita' },
                ])}

                {amount('valor', 'Valor (R$)')}

                {choices('status', 'Situação', [
                  { value: 'efetivada', label: 'Efetivada' },
                  { value: 'pendente', label: 'Pendente' },
                ])}

                {choices(
                  'conta_id',
                  'Conta',
                  data.accounts
                    .filter((a) => Number(a.ativo) === 1)
                    .map((a) => ({
                      value: String(a.id),
                      label: a.nome,
                    }))
                )}

                {choices('categoria_id', 'Categoria', [
                  { value: '', label: 'Sem categoria' },
                  ...categories.map((c) => ({
                    value: String(c.id),
                    label: c.nome,
                  })),
                ])}

                {is('data_competencia')}

                <Field
                  label="Observações"
                  value={String(draft.observacoes || '')}
                  onChangeText={(v) => setValue('observacoes', v)}
                  multiline
                />
              </>
            ) : null}

            {type === 'account' ? (
              <>
                {is('nome')}

                {choices('tipo', 'Tipo de conta', [
                  { value: 'banco', label: 'Banco' },
                  { value: 'dinheiro', label: 'Dinheiro' },
                  {
                    value: 'carteira_digital',
                    label: 'Carteira digital',
                  },
                  { value: 'outros', label: 'Outros' },
                ])}

                {is('instituicao')}

                {amount('saldo_inicial', 'Saldo inicial (R$)')}

                {choices('incluir_no_patrimonio', 'Incluir no patrimônio?', [
                  { value: 1, label: 'Sim' },
                  { value: 0, label: 'Não' },
                ])}
              </>
            ) : null}

            {type === 'goal' ? (
              <>
                {is('nome')}
                {amount('valor_objetivo', 'Valor objetivo (R$)')}
                {is('data_limite')}
              </>
            ) : null}

            {type === 'contribution' ? (
              <>
                {amount('valor', 'Valor do aporte (R$)')}
                {is('data_aporte')}
                {is('descricao')}
              </>
            ) : null}

            {type === 'budget' ? (
              <>
                {is('nome')}

                {choices(
                  'categoria_id',
                  'Categoria de despesa',
                  categories
                    .filter((c) => c.tipo === 'despesa')
                    .map((c) => ({
                      value: String(c.id),
                      label: c.nome,
                    }))
                )}

                {amount('valor_limite', 'Limite (R$)')}
                {is('mes')}
                {is('ano')}
              </>
            ) : null}

            {type === 'movement' ? (
              <>
                {choices('tipo_movimento', 'Tipo de operação', [
                  { value: 'aporte', label: 'Aporte' },
                  { value: 'resgate', label: 'Resgate' },
                  { value: 'dividendo', label: 'Dividendo' },
                  { value: 'juros', label: 'Juros' },
                  { value: 'taxa', label: 'Taxa' },
                  { value: 'outro', label: 'Outro' },
                ])}

                {amount('valor_movimento', 'Valor da operação (R$)')}
                {amount('quantidade_movimento', 'Quantidade movimentada')}
                {is('data_movimentacao')}
                {is('descricao_movimentacao')}
              </>
            ) : null}

            {type === 'evaluation' ? (
              <>
                {amount('valor_atual', 'Valor total atual (R$)')}
                {amount('quantidade_avaliacao', 'Quantidade atual')}
                {is('data_avaliacao')}
              </>
            ) : null}

            {type === 'investment' ? (
              <>
                {is('nome')}

                {choices('tipo', 'Tipo', [
                  { value: 'renda_fixa', label: 'Renda fixa' },
                  { value: 'acao', label: 'Ação' },
                  { value: 'fii', label: 'FII' },
                  { value: 'fundo', label: 'Fundo' },
                  { value: 'cripto', label: 'Cripto' },
                  { value: 'tesouro', label: 'Tesouro' },
                  { value: 'outro', label: 'Outro' },
                ])}

                {is('instituicao')}
                {is('ticker')}
                {amount('quantidade', 'Quantidade')}
                {amount('preco_medio', 'Preço médio')}
                {amount('valor_investido', 'Valor investido (R$)')}
                {amount('valor_atual', 'Valor atual (R$)')}
                {is('data_inicio')}
              </>
            ) : null}

            {type === 'category' ? (
              <>
                {is('nome')}

                {choices('tipo', 'Tipo da categoria', [
                  { value: 'receita', label: 'Receita' },
                  { value: 'despesa', label: 'Despesa' },
                ])}
              </>
            ) : null}

            {type === 'simulation' ? (
              <>
                {is('nome')}
                {amount('valor_inicial', 'Valor inicial (R$)')}
                {amount('aporte_mensal', 'Aporte mensal (R$)')}
                {amount('taxa_juros_mensal', 'Taxa mensal (%)')}
                {is('periodo_meses')}

                {choices('tipo_taxa', 'Tipo da taxa', [
                  { value: 'estimada', label: 'Estimada' },
                  { value: 'fixa', label: 'Fixa' },
                ])}
              </>
            ) : null}
          </ScrollView>

          <View style={styles.modalActions}>
            <Button
              title="Cancelar"
              variant="secondary"
              onPress={p.onClose}
            />

            <Button
              title="Salvar"
              icon="check"
              onPress={p.onSave}
              disabled={p.busy}
            />
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

function accountType(type) {
  return (
    {
      banco: 'Conta bancária',
      dinheiro: 'Dinheiro',
      carteira_digital: 'Carteira digital',
      outros: 'Outros',
    }[type] ||
    type ||
    'Conta'
  );
}

function investmentType(type) {
  return (
    {
      renda_fixa: 'Renda fixa',
      acao: 'Ação',
      fii: 'FII',
      fundo: 'Fundo',
      cripto: 'Cripto',
      tesouro: 'Tesouro',
      outro: 'Outro',
    }[type] ||
    type ||
    'Investimento'
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: C.beige,
  },

  loading: {
    flex: 1,
    backgroundColor: C.beige,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 12,
  },

  muted: {
    color: C.muted,
    fontSize: 13,
  },

  mutedSmall: {
    color: C.muted,
    fontSize: 11,
    marginTop: 4,
  },

  flex1: {
    flex: 1,
  },

  appHeader: {
    height: 62,
    backgroundColor: C.beige,
    paddingHorizontal: 18,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
  },

  mascot: {
    width: 42,
    height: 42,
  },

  brand: {
    color: C.dark,
    fontSize: 18,
    fontWeight: '900',
    letterSpacing: 2,
  },

  brandSub: {
    color: C.muted,
    fontSize: 8,
    letterSpacing: 1.2,
    marginTop: 1,
  },

  avatar: {
    width: 36,
    height: 36,
    backgroundColor: C.light,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },

  avatarText: {
    color: C.green,
    fontWeight: '800',
  },

  pageHeading: {
    paddingHorizontal: 20,
    paddingVertical: 14,
    backgroundColor: C.beige,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  pageTitle: {
    color: C.dark,
    fontSize: 22,
    fontWeight: '800',
  },

  pageSubtitle: {
    color: C.muted,
    marginTop: 3,
    fontSize: 11,
  },

  headerAdd: {
    backgroundColor: C.green,
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },

  content: {
    flex: 1,
    backgroundColor: C.beige,
  },

  scrollContent: {
    padding: 16,
    paddingBottom: 30,
  },

  welcomeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },

  disclaimer: {
    backgroundColor: C.light,
    borderRadius: 12,
    padding: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 10,
  },

  disclaimerText: {
    flex: 1,
    color: C.dark,
    fontSize: 10,
    lineHeight: 15,
  },

  welcomeTitle: {
    color: C.text,
    fontSize: 16,
    fontWeight: '800',
  },

  eyeButton: {
    height: 36,
    width: 36,
    borderRadius: 18,
    backgroundColor: C.white,
    alignItems: 'center',
    justifyContent: 'center',
  },

  heroCard: {
    backgroundColor: C.dark,
    borderColor: C.dark,
    padding: 20,
    marginBottom: 12,
  },

  heroLabel: {
    color: '#B9CDBD',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.3,
  },

  heroValue: {
    color: C.white,
    fontSize: 28,
    fontWeight: '900',
    marginTop: 7,
  },

  heroFooter: {
    borderTopWidth: 1,
    borderTopColor: '#FFFFFF25',
    marginTop: 18,
    paddingTop: 14,
    flexDirection: 'row',
    gap: 34,
  },

  heroMiniLabel: {
    color: '#C2D0C5',
    fontSize: 11,
  },

  heroMiniValue: {
    color: C.white,
    fontWeight: '700',
    marginTop: 4,
    fontSize: 14,
  },

  statGrid: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 12,
  },

  statCard: {
    flex: 1,
    backgroundColor: C.white,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: C.border,
    padding: 13,
    minHeight: 102,
  },

  statTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },

  statLabel: {
    color: C.muted,
    fontSize: 10,
    fontWeight: '600',
    flex: 1,
  },

  statIcon: {
    width: 29,
    height: 29,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
  },

  statValue: {
    color: C.text,
    fontSize: 16,
    fontWeight: '800',
    marginTop: 10,
  },

  statNote: {
    color: C.muted,
    fontSize: 10,
    marginTop: 4,
  },

  quickActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginVertical: 12,
    paddingVertical: 12,
  },

  quickAction: {
    alignItems: 'center',
    width: '24%',
    gap: 6,
  },

  quickIcon: {
    width: 44,
    height: 44,
    borderRadius: 15,
    backgroundColor: C.white,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: C.border,
  },

  quickText: {
    color: C.text,
    fontSize: 10,
    fontWeight: '600',
    textAlign: 'center',
  },

  sectionTitle: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 12,
    marginBottom: 9,
  },

  sectionTitleText: {
    color: C.text,
    fontSize: 15,
    fontWeight: '800',
  },

  linkText: {
    color: C.green,
    fontWeight: '700',
    fontSize: 12,
  },

  card: {
    backgroundColor: C.white,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: C.border,
    padding: 15,
    marginBottom: 10,
  },

  cardTitle: {
    color: C.text,
    fontSize: 14,
    fontWeight: '800',
  },

  cardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 12,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: C.border,
  },

  transactionRow: {
    minHeight: 76,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 10,
  },

  rowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: '#EEF0EB',
  },

  transactionIcon: {
    width: 38,
    height: 38,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },

  transactionMain: {
    flex: 1,
    minWidth: 0,
  },

  transactionName: {
    color: C.text,
    fontWeight: '700',
    fontSize: 13,
  },

  transactionMeta: {
    color: C.muted,
    fontSize: 10,
    marginTop: 4,
  },

  rowBadges: {
    flexDirection: 'row',
    marginTop: 4,
  },

  statusPill: {
    alignSelf: 'flex-start',
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 20,
  },

  statusText: {
    fontSize: 9,
    fontWeight: '700',
  },

  transactionRight: {
    alignItems: 'flex-end',
    gap: 8,
  },

  transactionValue: {
    fontSize: 12,
    fontWeight: '800',
  },

  rowActions: {
    flexDirection: 'row',
    gap: 12,
  },

  screenToolbar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: C.white,
    borderRadius: 12,
    marginHorizontal: 16,
    marginTop: 4,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: C.border,
  },

  searchInput: {
    flex: 1,
    height: 42,
    color: C.text,
    fontSize: 13,
  },

  filterRow: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    gap: 7,
  },

  filterChip: {
    backgroundColor: C.white,
    borderRadius: 30,
    borderWidth: 1,
    borderColor: C.border,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },

  filterChipActive: {
    backgroundColor: C.green,
    borderColor: C.green,
  },

  filterText: {
    color: C.muted,
    fontSize: 11,
    fontWeight: '700',
  },

  filterTextActive: {
    color: C.white,
  },

  bottomAction: {
    padding: 14,
    backgroundColor: C.beige,
  },

  button: {
    backgroundColor: C.green,
    minHeight: 44,
    borderRadius: 12,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },

  buttonText: {
    color: C.white,
    fontWeight: '800',
    fontSize: 13,
  },

  buttonSecondary: {
    backgroundColor: C.light,
    borderWidth: 1,
    borderColor: '#D7E0D5',
  },

  buttonGhost: {
    backgroundColor: 'transparent',
  },

  buttonDanger: {
    backgroundColor: C.red,
  },

  buttonSmall: {
    minHeight: 34,
    paddingHorizontal: 11,
    borderRadius: 10,
  },

  pageActions: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },

  accountTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },

  accountIcon: {
    height: 42,
    width: 42,
    borderRadius: 13,
    backgroundColor: C.light,
    alignItems: 'center',
    justifyContent: 'center',
  },

  accountBalance: {
    color: C.dark,
    fontSize: 23,
    fontWeight: '900',
    marginTop: 15,
  },

  budgetNumbers: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginVertical: 7,
  },

  budgetSpend: {
    color: C.text,
    fontSize: 18,
    fontWeight: '900',
  },

  progressTrack: {
    height: 8,
    borderRadius: 10,
    backgroundColor: '#EDF0EA',
    overflow: 'hidden',
    marginVertical: 8,
  },

  progressFill: {
    height: 8,
    borderRadius: 10,
  },

  goalHeading: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },

  goalIcon: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: C.light,
    justifyContent: 'center',
    alignItems: 'center',
  },

  percentText: {
    color: C.green,
    fontWeight: '900',
    fontSize: 15,
  },

  goalNumbers: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  goalCurrent: {
    color: C.dark,
    fontWeight: '800',
    fontSize: 13,
  },

  goalAction: {
    alignItems: 'flex-start',
    marginTop: 10,
  },

  investmentNumbers: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: C.border,
    marginTop: 12,
    paddingTop: 12,
  },

  investmentActions: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 12,
  },

  reportResult: {
    fontSize: 25,
    fontWeight: '900',
    marginTop: 10,
  },

  simulationValue: {
    fontSize: 22,
    fontWeight: '900',
    color: C.green,
    marginVertical: 10,
  },

  moreItem: {
    backgroundColor: C.white,
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 15,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 9,
  },

  moreIcon: {
    height: 40,
    width: 40,
    borderRadius: 12,
    backgroundColor: C.light,
    alignItems: 'center',
    justifyContent: 'center',
  },

  settingsName: {
    fontSize: 18,
    fontWeight: '800',
    color: C.text,
    marginTop: 12,
  },

  settingsStatus: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 16,
    marginBottom: 8,
    borderTopWidth: 1,
    borderTopColor: C.border,
    paddingTop: 12,
  },

  bottomBar: {
    backgroundColor: C.white,
    borderTopWidth: 1,
    borderTopColor: C.border,
    height: 66,
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    paddingBottom: Platform.OS === 'ios' ? 5 : 0,
  },

  tab: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
    height: 62,
  },

  tabText: {
    color: C.muted,
    fontSize: 9,
    fontWeight: '600',
  },

  tabTextActive: {
    color: C.green,
    fontWeight: '900',
  },

  tabActiveDot: {
    height: 3,
    width: 16,
    borderRadius: 4,
    backgroundColor: C.green,
    position: 'absolute',
    bottom: 0,
  },

  empty: {
    backgroundColor: C.white,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: C.border,
    padding: 25,
    alignItems: 'center',
    gap: 12,
  },

  emptyText: {
    color: C.muted,
    fontSize: 12,
    textAlign: 'center',
    lineHeight: 18,
  },

  toast: {
    position: 'absolute',
    bottom: 78,
    left: 16,
    right: 16,
    backgroundColor: C.dark,
    padding: 13,
    borderRadius: 13,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    elevation: 5,
  },

  toastText: {
    flex: 1,
    color: C.white,
    fontSize: 12,
    lineHeight: 17,
  },

  busyOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#F5F3EA66',
    alignItems: 'center',
    justifyContent: 'center',
  },

  authContainer: {
    flexGrow: 1,
    padding: 20,
    justifyContent: 'center',
    backgroundColor: C.beige,
  },

  authBrand: {
    alignItems: 'center',
    marginBottom: 22,
  },

  authMascot: {
    width: 100,
    height: 82,
  },

  authLogo: {
    color: C.dark,
    fontSize: 28,
    fontWeight: '900',
    letterSpacing: 4,
    marginTop: 4,
  },

  authTag: {
    color: C.muted,
    marginTop: 4,
    fontSize: 12,
  },

  authCard: {
    backgroundColor: C.white,
    borderWidth: 1,
    borderColor: C.border,
    borderRadius: 22,
    padding: 18,
    maxWidth: 520,
    width: '100%',
    alignSelf: 'center',
  },

  authTabs: {
    flexDirection: 'row',
    padding: 4,
    borderRadius: 12,
    backgroundColor: C.beige,
    marginBottom: 18,
  },

  authTab: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 9,
    borderRadius: 9,
  },

  authTabActive: {
    backgroundColor: C.white,
    elevation: 1,
  },

  authTabText: {
    color: C.muted,
    fontSize: 12,
    fontWeight: '700',
  },

  authTabTextActive: {
    color: C.green,
  },

  authTitle: {
    color: C.dark,
    fontWeight: '900',
    fontSize: 21,
  },

  authDescription: {
    color: C.muted,
    fontSize: 12,
    lineHeight: 18,
    marginTop: 6,
    marginBottom: 18,
  },

  authMessage: {
    backgroundColor: C.paleRed,
    borderColor: '#E8C9C2',
    borderWidth: 1,
    borderRadius: 10,
    padding: 11,
    marginTop: 12,
    marginBottom: 8,
  },

  authMessageText: {
    color: C.red,
    fontSize: 12,
    lineHeight: 18,
  },

  authDivider: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    marginVertical: 14,
  },

  authLine: {
    flex: 1,
    height: 1,
    backgroundColor: C.border,
  },

  authOr: {
    color: C.muted,
    fontSize: 11,
  },

  authFoot: {
    color: C.muted,
    fontSize: 10,
    lineHeight: 15,
    textAlign: 'center',
    marginTop: 15,
  },

  configureLink: {
    marginTop: 12,
    alignItems: 'center',
  },

  authApiBox: {
    marginTop: 16,
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: C.border,
  },

  fieldWrap: {
    marginBottom: 13,
  },

  label: {
    color: C.text,
    fontSize: 11,
    fontWeight: '800',
    marginBottom: 6,
  },

  input: {
    borderWidth: 1,
    borderColor: C.border,
    backgroundColor: '#FCFCFA',
    borderRadius: 11,
    minHeight: 44,
    paddingHorizontal: 12,
    paddingVertical: 10,
    color: C.text,
    fontSize: 13,
  },

  chipWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 7,
  },

  choiceChip: {
    borderWidth: 1,
    borderColor: C.border,
    backgroundColor: C.white,
    borderRadius: 20,
    paddingVertical: 8,
    paddingHorizontal: 12,
  },

  choiceChipActive: {
    backgroundColor: C.light,
    borderColor: C.green,
  },

  choiceChipText: {
    color: C.muted,
    fontSize: 11,
    fontWeight: '600',
  },

  choiceChipTextActive: {
    color: C.green,
    fontWeight: '900',
  },

  modalOverlay: {
    flex: 1,
    backgroundColor: '#15261D88',
    justifyContent: 'flex-end',
  },

  modalSheet: {
    backgroundColor: C.beige,
    maxHeight: '92%',
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
    paddingBottom: Platform.OS === 'ios' ? 20 : 10,
  },

  modalHeader: {
    padding: 18,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: 1,
    borderBottomColor: C.border,
  },

  modalTitle: {
    color: C.dark,
    fontSize: 18,
    fontWeight: '900',
  },

  modalClose: {
    height: 34,
    width: 34,
    backgroundColor: C.white,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
  },

  modalBody: {
    padding: 18,
    paddingBottom: 5,
  },

  modalActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 9,
    paddingHorizontal: 18,
    paddingTop: 10,
  },
});
