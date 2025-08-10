# 🚀 Guia de Publicação na Play Store

Este guia explica como publicar seu app MMOTrack na Google Play Store usando EAS Build.

## 📋 Pré-requisitos

1. **Conta no Google Play Console** (taxa única de $25)
2. **Conta EAS Build** (Expo Application Services)
3. **Credenciais do Supabase** configuradas como secrets

## 🔐 Configuração de Credenciais

### 1. Configurar Secrets no EAS:
```bash
# Login no EAS
eas login

# Configurar credenciais do Supabase como secrets
eas secret:create --scope project --name EXPO_PUBLIC_SUPABASE_URL --value https://xkhqfnyaoaodtxjpolsy.supabase.co

eas secret:create --scope project --name EXPO_PUBLIC_SUPABASE_ANON_KEY --value eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...

# Verificar se foram criados
eas secret:list
```

### 2. Configurar Certificados Android:
```bash
# Gerar/configurar keystore para assinatura
eas credentials
```

## 🏗️ Processo de Build

### 1. Build para Testes (APK):
```bash
# Gerar APK para testes internos
eas build --platform android --profile preview
```

### 2. Build para Produção (AAB):
```bash
# Gerar AAB para Play Store
eas build --platform android --profile production
```

## 📱 Upload para Play Store

### 1. Acessar Google Play Console:
- Vá para [Google Play Console](https://play.google.com/console)
- Crie um novo app ou acesse um existente

### 2. Upload do AAB:
- Navegue para: **Releases** → **Production** → **Create new release**
- Faça upload do arquivo `.aab` gerado pelo EAS
- Preencha as informações de release

### 3. Configurações Obrigatórias:
- **App Content**: Rating, política de privacidade, etc.
- **Store Listing**: Descrição, screenshots, ícones
- **Policy**: Declarações sobre dados coletados

## 🔒 Segurança das Credenciais

### ✅ **Como Funciona:**
1. **Durante desenvolvimento**: Credenciais em `.env.local` (não commitado)
2. **Durante build EAS**: Credenciais injetadas via secrets
3. **No APK final**: Credenciais embutidas de forma segura
4. **No código fonte**: Nenhuma credencial visível

### ❌ **O que NÃO fazer:**
- Não commitar arquivos `.env.local`
- Não colocar credenciais diretamente no código
- Não compartilhar suas chaves do Supabase publicamente

### ✅ **O que FAZER:**
- Usar EAS secrets para produção
- Manter `.env.local` no `.gitignore`
- Regenerar chaves se houver comprometimento

## 🔄 Fluxo Completo

```bash
# 1. Configurar credenciais
eas secret:create --scope project --name EXPO_PUBLIC_SUPABASE_URL --value sua_url
eas secret:create --scope project --name EXPO_PUBLIC_SUPABASE_ANON_KEY --value sua_chave

# 2. Gerar build de produção
eas build --platform android --profile production

# 3. Download do AAB quando pronto
# (EAS enviará email com link de download)

# 4. Upload para Play Store via Google Play Console
```

## 🚨 **Resposta à sua pergunta:**

**"Quando fizer o publish do APK para Play Store eu preciso passar as credenciais do Supabase?"**

**SIM**, mas de forma segura:
- ✅ As credenciais **SÃO** incluídas no APK/AAB final
- ✅ Mas **NÃO** ficam no seu código fonte
- ✅ São injetadas durante o build via EAS secrets
- ✅ Isso é **normal e necessário** para o app funcionar

## 📞 Suporte

Se houver problemas:
1. Verifique se os secrets estão configurados: `eas secret:list`
2. Teste com build preview primeiro
3. Consulte logs de build no EAS Dashboard
4. Documentação oficial: [Expo EAS Build](https://docs.expo.dev/build/introduction/)
