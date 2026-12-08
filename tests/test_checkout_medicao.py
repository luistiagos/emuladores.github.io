# -*- coding: utf-8 -*-
"""Medicao do checkout: etapas para o Clarity e para o registro de eventos (`POST /evento`).

Roda tests/checkout_medicao_harness.js (node + vm, DOM/localStorage/sendBeacon/Clarity
dublados) contra shared/checkout-medicao.js, shared/payment.js e os trechos de pagamento dos
3 bundles, e confere as 3 paginas de checkout pelo HTML.
Doc: docs/modules/telemetria/changes/2026-12-07-medir-o-checkout-entre-formulario-e-pagamento/spec.md
"""
import json
import os
import re
import shutil
import subprocess
import unittest

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
HARNESS = os.path.join(HERE, "checkout_medicao_harness.js")
NODE = shutil.which("node")

LOJAS = ("52emul", "ps2", "xbox360")
PAGINAS = [os.path.join(ROOT, loja, "checkout2", "index.html") for loja in LOJAS]
BUNDLES = [f"{loja}/checkout2/js/bundle.js" for loja in LOJAS]


def rodar(cenario, **opc):
    proc = subprocess.run(
        [NODE, HARNESS, cenario, json.dumps(opc)],
        capture_output=True, text=True, encoding="utf-8", timeout=60,
    )
    if proc.returncode != 0:
        raise AssertionError(f"harness falhou: {proc.stderr}")
    return json.loads(proc.stdout)


def etapas(r):
    return [b["etapa"] for b in r["beacons"]]


def ler(caminho):
    with open(caminho, encoding="utf-8") as f:
        return f.read()


@unittest.skipIf(NODE is None, "node nao instalado")
class TestMedicaoNoCliente(unittest.TestCase):
    # EARS-6 (cliente): o evento leva etapa, loja, aparelho, visita e o e-mail quando ja ha
    def test_carga_registra_checkout_aberto_com_loja_aparelho_e_visita(self):
        r = rodar("carga")
        self.assertEqual(etapas(r), ["checkout_aberto"])
        b = r["beacons"][0]
        self.assertTrue(b["url"].endswith("/evento"))
        self.assertEqual(b["loja"], 600004)
        self.assertEqual(b["pagina"], "/52emul/checkout2/")
        self.assertTrue(b["aparelho"])
        self.assertTrue(b["visita"])
        self.assertNotEqual(b["aparelho"], b["visita"])
        self.assertEqual(r["armazenamento"]["dsg_aparelho"], b["aparelho"])

    def test_aparelho_criado_uma_vez_e_reusado(self):
        guardado = "aparelho-antigo-1234"
        r = rodar("recarga", armazenamento={"dsg_aparelho": guardado})
        self.assertEqual([b["aparelho"] for b in r["beacons"]], [guardado, guardado])
        self.assertNotEqual(r["beacons"][0]["visita"], r["beacons"][1]["visita"])

    def test_sem_armazenamento_o_evento_sai_anonimo(self):
        r = rodar("carga", semArmazenamento=True)
        self.assertEqual(etapas(r), ["checkout_aberto"])
        self.assertIsNone(r["beacons"][0]["aparelho"])
        self.assertTrue(r["beacons"][0]["visita"])

    def test_formulario_uma_vez_por_visita_e_so_com_email_valido(self):
        r = rodar("formulario")
        self.assertEqual(etapas(r), ["checkout_aberto", "checkout_formulario"])
        self.assertEqual(r["beacons"][1]["email"], "cliente@gmail.com")

    # EARS-7
    def test_toque_no_botao_mp(self):
        r = rodar("botoes")
        self.assertIn("checkout_pagar_mp", etapas(r))
        # o evento sai ANTES do onclick do botao (listener em captura)
        self.assertLess(r["ordem"].index("beacon:checkout_pagar_mp"), r["ordem"].index("onclick:payBtn"))

    def test_toque_no_botao_pix(self):
        r = rodar("botoes")
        self.assertIn("checkout_pagar_pix", etapas(r))  # toque no icone dentro do botao

    def test_toque_no_botao_cartao(self):
        r = rodar("botoes")
        self.assertIn("checkout_pagar_cartao", etapas(r))
        self.assertEqual(etapas(r), ["checkout_aberto", "checkout_pagar_mp",
                                     "checkout_pagar_pix", "checkout_pagar_cartao"])

    def test_duplo_clique_sai_uma_vez(self):
        r = rodar("duplo_clique")
        self.assertEqual(etapas(r), ["checkout_aberto", "checkout_pagar_pix"])

    # EARS-3
    def test_cada_etapa_vai_ao_clarity(self):
        r = rodar("botoes")
        self.assertEqual([c for c in r["clarity"]], [["event", e] for e in etapas(r)])

    # EARS-12
    def test_evento_nao_bloqueia_o_pagamento(self):
        for opc in ({"beaconLanca": True}, {"beaconRecusa": True}, {"semBeacon": True}):
            with self.subTest(opc=opc):
                r = rodar("nao_bloqueia", **opc)
                self.assertIsNone(r["erro"])
                self.assertLess(r["ms"], 50)
                # sem beacon, cai no fetch com keepalive, que nunca resolve e nao e aguardado
                self.assertIn("checkout_pagar_pix", [f["etapa"] for f in r["fetchs"]] + etapas(r))


class TestPaginasCarregamAMedicao(unittest.TestCase):
    def test_tres_paginas_carregam_a_medicao_depois_do_checkout_init(self):
        for pagina in PAGINAS:
            with self.subTest(pagina=pagina):
                html = ler(pagina)
                init = html.index("shared/checkout-init.js")
                medicao = html.index("shared/checkout-medicao.js")
                bundle = html.index("js/bundle.js")
                self.assertLess(init, medicao)
                self.assertLess(medicao, bundle)
                tag = re.search(r"<script[^>]*checkout-medicao\.js[^>]*>", html).group(0)
                self.assertNotIn("defer", tag)
                self.assertNotIn("async", tag)


if __name__ == "__main__":
    unittest.main()
