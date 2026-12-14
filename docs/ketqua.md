[
  {
    "policyname": "Users can view own order items",
    "roles": "{public}",
    "cmd": "SELECT",
    "qual": "(EXISTS ( SELECT 1\n   FROM orders\n  WHERE ((orders.id = order_items.order_id) AND (orders.user_id = auth.uid()))))"
  },
  {
    "policyname": "view_order_items",
    "roles": "{public}",
    "cmd": "SELECT",
    "qual": "(EXISTS ( SELECT 1\n   FROM orders\n  WHERE ((orders.id = order_items.order_id) AND ((orders.user_id = auth.uid()) OR (EXISTS ( SELECT 1\n           FROM users\n          WHERE ((users.id = auth.uid()) AND (users.role = ANY (ARRAY['ADMIN'::user_role, 'STAFF'::user_role])))))))))"
  }
]