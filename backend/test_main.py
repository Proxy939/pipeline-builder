import unittest
from types import SimpleNamespace

from main import check_is_dag


def _nodes(*ids):
    return [SimpleNamespace(id=i) for i in ids]


def _edges(*pairs):
    return [SimpleNamespace(source=s, target=t) for s, t in pairs]


class TestCheckIsDag(unittest.TestCase):
    def test_empty_graph_is_dag(self):
        self.assertTrue(check_is_dag([], []))

    def test_linear_and_diamond_dag(self):
        self.assertTrue(check_is_dag(_nodes("a", "b", "c"), _edges(("a", "b"), ("b", "c"))))
        self.assertTrue(
            check_is_dag(
                _nodes("a", "b", "c", "d"),
                _edges(("a", "b"), ("a", "c"), ("b", "d"), ("c", "d")),
            )
        )

    def test_self_loop_and_cycles_are_not_dag(self):
        self.assertFalse(check_is_dag(_nodes("a"), _edges(("a", "a"))))
        self.assertFalse(check_is_dag(_nodes("a", "b"), _edges(("a", "b"), ("b", "a"))))
        self.assertFalse(
            check_is_dag(
                _nodes("a", "b", "c"),
                _edges(("a", "b"), ("b", "c"), ("c", "a")),
            )
        )

    def test_ignores_dangling_edges(self):
        self.assertTrue(check_is_dag(_nodes("a", "b"), _edges(("a", "b"), ("b", "missing"))))

    def test_duplicate_node_ids_do_not_report_false_cycle(self):
        self.assertTrue(check_is_dag(_nodes("a", "a", "b"), _edges(("a", "b"))))


if __name__ == "__main__":
    unittest.main()
