return {
  {
    "mfussenegger/nvim-lint",
    optional = true,
    opts = {
      linters = {
        ["markdownlint-cli2"] = {
          -- Do not append "--"; it makes stdin ("-") stop working with markdownlint-cli2.
          prepend_args = {
            "--config",
            vim.fn.stdpath("config") .. "/.markdownlint-cli2.yaml",
          },
        },
      },
    },
  },
}
