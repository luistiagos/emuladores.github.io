"""O PageView enviado pelo servidor (fbPixelRequest -> /fbPixel -> content_ids na Meta) leva o
produto principal da store, o mesmo que o checkout dela carrega (window.MAIN_PACKAGE_ID_OVERRIDE,
lido por shared/checkout-init.js). Decisao do dono em 2026-12-12.

A landing nao carrega o checkout-init.js, entao o id e literal na pagina; este teste e o que
mantem as duas copias iguais.
Bug: docs/modules/telemetria/bugs/2026-12-11-funil-do-dashboard-de-leads-mostra-19100-por-cento-pageview-da-multigames-nao-chega-e-topo-conta-so-quem-parou.md
"""
import os
import re
import unittest

RAIZ = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

# loja -> paginas servidas que chamam fbPixelRequest
PAGINAS = {
    "52emul": ["52emul/index.html"],
    "ps2": ["ps2/index.html"],
    "xbox360": ["xbox360/index.html", "xbox360/checkout2/index.html"],
}

CHAMADA = re.compile(r"""fbPixelRequest\(\s*['"]PageView['"]\s*,\s*([^)\s]+)\s*\)""")
PRINCIPAL = re.compile(r"MAIN_PACKAGE_ID_OVERRIDE\s*=\s*(\d+)")


def ler(caminho):
    with open(os.path.join(RAIZ, caminho), encoding="utf-8") as f:
        return f.read()


class TestPixelProdutoPrincipal(unittest.TestCase):
    def test_pageview_do_servidor_manda_o_principal_do_checkout(self):
        for loja, paginas in PAGINAS.items():
            principais = PRINCIPAL.findall(ler(f"{loja}/checkout2/index.html"))
            self.assertEqual(len(principais), 1, loja)
            for pagina in paginas:
                with self.subTest(pagina=pagina):
                    ids = CHAMADA.findall(ler(pagina))
                    self.assertTrue(ids, f"{pagina} nao chama fbPixelRequest('PageView', ...)")
                    self.assertEqual(ids, principais * len(ids))


if __name__ == "__main__":
    unittest.main()
