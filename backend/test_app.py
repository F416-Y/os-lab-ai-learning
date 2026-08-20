import os
import unittest

# Keep all tests offline and ensure no local environment key enables an LLM request.
os.environ["LLM_API_KEY"] = ""

from app import app


CUSTOM_PROCESSES = [
    {"id": "P1", "arrival": 0, "burst": 4, "priority": 2},
    {"id": "P2", "arrival": 1, "burst": 3, "priority": 3},
    {"id": "P3", "arrival": 1, "burst": 1, "priority": 1},
]


class ExplainEndpointTest(unittest.TestCase):
    def setUp(self):
        app.config.update(TESTING=True)
        self.client = app.test_client()

    def post_explain(self, action, context, question=""):
        return self.client.post(
            "/api/ai/explain",
            json={"action": action, "context": context, "question": question},
        )

    def test_rejects_non_object_json_bodies(self):
        for payload in (["x"], "text", 1, None):
            response = self.client.post("/api/ai/explain", json=payload)
            self.assertEqual(response.status_code, 400)
            self.assertIn("JSON 对象", response.json["error"])

    def test_accepts_consistent_binary_game_facts(self):
        response = self.post_explain("binary-game", {"result": 43, "bits": "101011"})
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json["source"], "fallback")
        self.assertIn("43", response.json["message"])

    def test_rejects_forged_binary_game_facts(self):
        response = self.post_explain("binary-game", {"result": 63, "bits": "101011"})
        self.assertEqual(response.status_code, 400)
        self.assertIn("不一致", response.json["error"])

    def test_rejects_inconsistent_binary_practice_facts(self):
        response = self.post_explain(
            "binary-correct",
            {"target": 43, "answer": "101010", "correctAnswer": "101011"},
        )
        self.assertEqual(response.status_code, 400)
        self.assertIn("必须正确", response.json["error"])

    def test_recomputes_custom_priority_schedule_and_ignores_client_summary(self):
        response = self.post_explain(
            "os-scheduling",
            {
                "algorithm": "非抢占优先级",
                "processes": CUSTOM_PROCESSES,
                "order": "伪造顺序",
                "averageWaiting": "0.00",
                "makespan": 1,
            },
        )
        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json["source"], "fallback")
        self.assertIn("P1 → P3 → P2", response.json["message"])
        self.assertIn("2.33", response.json["message"])

    def test_rejects_invalid_custom_processes(self):
        response = self.post_explain(
            "os-scheduling",
            {
                "algorithm": "FCFS",
                "processes": [
                    {"id": "P1", "arrival": 0, "burst": 2, "priority": 1},
                    {"id": "P1", "arrival": 1, "burst": 1, "priority": 2},
                ],
            },
        )
        self.assertEqual(response.status_code, 400)
        self.assertIn("不能重复", response.json["error"])

    def test_recomputes_memory_translation_before_explaining(self):
        valid = self.post_explain(
            "os-memory",
            {
                "address": 4101,
                "page": 1,
                "offset": 5,
                "frame": 1,
                "physicalAddress": 4101,
                "pageFault": False,
                "pageSize": 4096,
            },
        )
        self.assertEqual(valid.status_code, 200)
        self.assertIn("物理地址", valid.json["message"])

        forged = self.post_explain(
            "os-memory",
            {
                "address": 4101,
                "page": 1,
                "offset": 5,
                "frame": 7,
                "physicalAddress": 28677,
                "pageFault": False,
                "pageSize": 4096,
            },
        )
        self.assertEqual(forged.status_code, 400)
        self.assertIn("不一致", forged.json["error"])

    def test_rejects_forged_permission_symbolic_value(self):
        response = self.post_explain(
            "os-permission",
            {"code": "754", "symbolic": "rwxrwxrwx"},
        )
        self.assertEqual(response.status_code, 400)
        self.assertIn("不一致", response.json["error"])


if __name__ == "__main__":
    unittest.main()
