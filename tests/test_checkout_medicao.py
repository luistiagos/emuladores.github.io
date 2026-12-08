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


@unittest.skipIf(NODE is None, "node nao instalado")
class TestEtapasDoPagamento(unittest.TestCase):
    PIX_OK = {"/create_pix_payment": {"qr_code": "000201PIX", "qr_code_base64": "AAAA",
                                      "amount": 45.9, "payment_id": 1}}

    # EARS-8
    def test_qr_exibido_registra(self):
        r = rodar("pix", respostas=self.PIX_OK)
        self.assertEqual(r["modal"], "flex")
        self.assertEqual(etapas(r), ["checkout_aberto", "checkout_pix_exibido"])

    def test_pix_com_erro_nao_registra_qr_exibido(self):
        r = rodar("pix", respostas={"/create_pix_payment": {"error": "x"}})
        self.assertNotIn("checkout_pix_exibido", etapas(r))

    # EARS-9
    def test_validacao_recusada_registra_o_campo(self):
        casos = [
            ("pix", {"email": "sem-arroba"}, "email"),
            ("cartao_email_invalido", {}, "email"),
        ] + [("mp", {"bundle": b, "email": "x"}, "email") for b in BUNDLES] \
          + [("mp", {"bundle": b, "cel": "123"}, "telefone") for b in BUNDLES]
        for cenario, opc, campo in casos:
            with self.subTest(cenario=cenario, opc=opc):
                r = rodar(cenario, **opc)
                recusas = [b for b in r["beacons"] if b["etapa"] == "checkout_recusado"]
                self.assertEqual([b["detalhe"] for b in recusas], [campo])
                self.assertFalse([o for o in r["ordem"] if o.startswith("redirect:")])

    # EARS-10
    def test_erro_do_pix_registra_o_motivo(self):
        r = rodar("pix", respostas={"/create_pix_payment": {"error": "valor invalido"}})
        erro = [b for b in r["beacons"] if b["etapa"] == "checkout_erro"]
        self.assertEqual([b["detalhe"] for b in erro], ["pix servidor: valor invalido"])
        self.assertIn("alert:Erro ao gerar PIX: valor invalido", r["ordem"])  # aviso de antes segue

        r = rodar("pix", respostas={"/create_pix_payment": "rede"})
        erro = [b for b in r["beacons"] if b["etapa"] == "checkout_erro"]
        self.assertEqual(len(erro), 1)
        self.assertTrue(erro[0]["detalhe"].startswith("pix rede: "))
        self.assertTrue(any(o.startswith("alert:Erro ao gerar QR Code PIX") for o in r["ordem"]))

    def test_erro_do_cartao_e_do_mp_registram_o_motivo(self):
        r = rodar("cartao_erro", respostas={"/create_card_payment": {"error": "recusado no MP"}})
        self.assertIn("cartao servidor: recusado no MP",
                      [b.get("detalhe") for b in r["beacons"] if b["etapa"] == "checkout_erro"])
        r = rodar("cartao_erro", respostas={"/create_card_payment": "rede"})
        self.assertTrue([b for b in r["beacons"] if b["etapa"] == "checkout_erro"
                         and b["detalhe"].startswith("cartao rede: ")])
        for bundle in BUNDLES:
            with self.subTest(bundle=bundle):
                r = rodar("mp", bundle=bundle, respostas={"/createMLlink_v2": {"error": "sem estoque"}})
                self.assertIn("mp servidor: sem estoque",
                              [b.get("detalhe") for b in r["beacons"] if b["etapa"] == "checkout_erro"])
                r = rodar("mp", bundle=bundle, respostas={"/createMLlink_v2": "rede"})
                self.assertTrue([b for b in r["beacons"] if b["etapa"] == "checkout_erro"
                                 and b["detalhe"].startswith("mp rede: ")])

    # EARS-11
    def test_saida_para_o_mp_registra_antes(self):
        url = "https://www.mercadopago.com.br/checkout/v1/redirect?pref_id=1"
        for bundle in BUNDLES:
            for resposta in ({"checkout_url": url}, url):
                with self.subTest(bundle=bundle, resposta=type(resposta).__name__):
                    r = rodar("mp", bundle=bundle, respostas={"/createMLlink_v2": resposta})
                    self.assertIn("redirect:" + url, r["ordem"])
                    self.assertLess(r["ordem"].index("beacon:checkout_indo_ao_mp"),
                                    r["ordem"].index("redirect:" + url))

    def test_pagamento_segue_igual_sem_a_medicao(self):
        r = rodar("pix", semMedicao=True, respostas=self.PIX_OK)
        self.assertEqual(r["modal"], "flex")
        self.assertEqual(r["beacons"], [])
        url = "https://www.mercadopago.com.br/x"
        for bundle in BUNDLES:
            with self.subTest(bundle=bundle):
                r = rodar("mp", semMedicao=True, bundle=bundle, respostas={"/createMLlink_v2": url})
                self.assertIn("redirect:" + url, r["ordem"])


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


def _tag_clarity(html):
    m = re.search(r"<script([^>]*)>((?:(?!</script>).)*clarity\.ms/tag/(?:(?!</script>).)*)</script>",
                  html, re.S)
    return (m.group(1), m.group(2)) if m else (None, None)


class TestClarity(unittest.TestCase):
    # EARS-1
    def test_clarity_nas_tres_paginas_de_checkout(self):
        for pagina in PAGINAS:
            with self.subTest(pagina=pagina):
                html = ler(pagina)
                attrs, corpo = _tag_clarity(html)
                self.assertIsNotNone(corpo, "snippet do Clarity ausente")
                self.assertIn('"zplbye22jx"', corpo)
                self.assertLess(html.index("clarity.ms/tag/"), html.index("</head>"))

    # EARS-5
    def test_clarity_fora_do_rocket_loader(self):
        for pagina in PAGINAS:
            with self.subTest(pagina=pagina):
                attrs, _ = _tag_clarity(ler(pagina))
                self.assertIn('data-cfasync="false"', attrs)

    # EARS-2
    def test_campos_pessoais_mascarados(self):
        for pagina in PAGINAS:
            html = ler(pagina)
            for campo in ("email", "cel", "cupom", "cardBrickInner"):
                with self.subTest(pagina=pagina, campo=campo):
                    tag = re.search(r'<(?:input|div)\b[^>]*\bid="%s"[^>]*>' % campo, html).group(0)
                    self.assertIn('data-clarity-mask="True"', tag)

    def test_politica_de_privacidade_cita_o_clarity(self):
        html = ler(os.path.join(ROOT, "politica-de-privacidade.html"))
        self.assertIn("Microsoft Clarity", html)
        self.assertIn("não são gravados", html)


@unittest.skipIf(NODE is None, "node nao instalado")
class TestCheckoutSemClarity(unittest.TestCase):
    # EARS-4
    def test_checkout_funciona_sem_clarity(self):
        pix_ok = TestEtapasDoPagamento.PIX_OK
        for modo in ("ausente", "lanca", "fila"):
            with self.subTest(clarity=modo):
                r = rodar("botoes", clarity=modo)
                self.assertEqual(etapas(r), ["checkout_aberto", "checkout_pagar_mp",
                                             "checkout_pagar_pix", "checkout_pagar_cartao"])
                r = rodar("pix", clarity=modo, respostas=pix_ok)
                self.assertEqual(r["modal"], "flex")
                self.assertIn("checkout_pix_exibido", etapas(r))
        # bloqueado: o stub do snippet so enfileira, nada lanca
        r = rodar("botoes", clarity="fila")
        self.assertEqual([q[1] for q in r["clarityFila"]], etapas(r))


if __name__ == "__main__":
    unittest.main()
