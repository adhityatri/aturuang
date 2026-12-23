// @ts-check
import withNuxt from './.nuxt/eslint.config.mjs'

const coreForbiddenGlobals = [
  {
    name: 'useSupabaseClient',
    message: 'Lapisan domain/application tidak boleh mengakses Supabase. Gunakan port repository.',
  },
  {
    name: 'useSupabaseUser',
    message: 'Terima userId sebagai input use case, bukan ambil dari Nuxt.',
  },
  {
    name: 'useToast',
    message: 'Toast adalah tanggung jawab presentasi.',
  },
  {
    name: 'ref',
    message: 'Lapisan domain/application harus bebas framework reaktif.',
  },
  {
    name: 'computed',
    message: 'Lapisan domain/application harus bebas framework reaktif.',
  },
  {
    name: 'defineStore',
    message: 'Lapisan domain/application tidak boleh mengetahui Pinia.',
  },
  {
    name: 'useNuxtApp',
    message: 'Lapisan domain/application tidak boleh mengetahui Nuxt.',
  },
  {
    name: 'navigateTo',
    message: 'Navigasi adalah tanggung jawab presentasi.',
  },
]

export default withNuxt(
  // Your custom configs here
  {
    rules: {
      'no-console': 'off',
      'no-unused-vars': 'warn',
      'vue/no-unused-components': 'warn',
      'vue/multi-word-component-names': 'off',
      "prefer-const": "error",
      "@typescript-eslint/no-explicit-any": "warn",
      "vue/first-attribute-linebreak" : 'off'
    },
  },
  // Boundary: domain & application harus murni (tanpa Nuxt, Vue, Pinia, Supabase).
  {
    files: ['app/domain/**/*.ts', 'app/application/**/*.ts'],
    rules: {
      'no-unused-vars': 'off',
      '@typescript-eslint/no-unused-vars': 'warn',
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: [
                '@supabase/*',
                '@nuxtjs/*',
                'pinia',
                'vue',
                'vue-router',
                '#imports',
                '~/infrastructure/*',
                '~/stores/*',
                '~/composables/*',
                '~/plugins/*',
              ],
              message:
                'Lapisan domain/application tidak boleh bergantung pada framework atau infrastruktur.',
            },
          ],
        },
      ],
      'no-restricted-globals': ['error', ...coreForbiddenGlobals],
    },
  },
  // Boundary: store hanya presentasi tipis, tidak mengakses Supabase/Toast langsung.
  {
    files: ['app/stores/**/*.ts'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          paths: [
            {
              name: '@supabase/supabase-js',
              message: 'Store harus memanggil use case lewat composition root (composable).',
            },
          ],
          patterns: [
            {
              group: ['~/infrastructure/*'],
              message:
                'Store tidak boleh menginstansiasi adapter langsung. Gunakan composition root di app/composables.',
            },
          ],
        },
      ],
      // TODO(Fase 4): naikkan menjadi 'error' setelah semua store dimigrasi.
      'no-restricted-globals': [
        'warn',
        {
          name: 'useSupabaseClient',
          message: 'Store harus memanggil use case lewat composition root (composable).',
        },
        {
          name: 'useSupabaseUser',
          message: 'Ambil user dari composition root, bukan langsung dari Nuxt/Supabase.',
        },
        {
          name: 'useToast',
          message: 'Toast adalah tanggung jawab presentasi (komponen).',
        },
      ],
    },
  }
)
