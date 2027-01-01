-- All 36 Nigerian states + Federal Capital Territory (Abuja active for MVP)
insert into public.states (name, code, is_active) values
  ('Abia', 'AB', false), ('Adamawa', 'AD', false), ('Akwa Ibom', 'AK', false),
  ('Anambra', 'AN', false), ('Bauchi', 'BA', false), ('Bayelsa', 'BY', false),
  ('Benue', 'BE', false), ('Borno', 'BO', false), ('Cross River', 'CR', false),
  ('Delta', 'DE', false), ('Ebonyi', 'EB', false), ('Edo', 'ED', false),
  ('Ekiti', 'EK', false), ('Enugu', 'EN', false), ('Federal Capital Territory (Abuja)', 'FCT', true),
  ('Gombe', 'GO', false), ('Imo', 'IM', false), ('Jigawa', 'JI', false),
  ('Kaduna', 'KD', false), ('Kano', 'KN', false), ('Katsina', 'KT', false),
  ('Kebbi', 'KE', false), ('Kogi', 'KO', false), ('Kwara', 'KW', false),
  ('Lagos', 'LA', false), ('Nasarawa', 'NA', false), ('Niger', 'NI', false),
  ('Ogun', 'OG', false), ('Ondo', 'ON', false), ('Osun', 'OS', false),
  ('Oyo', 'OY', false), ('Plateau', 'PL', false), ('Rivers', 'RI', false),
  ('Sokoto', 'SO', false), ('Taraba', 'TA', false), ('Yobe', 'YO', false),
  ('Zamfara', 'ZA', false)
on conflict (code) do update set is_active = excluded.is_active;

-- Seed FCT Abuja Area Councils
insert into public.lgas (state_id, name)
select s.id, lga_name
from public.states s
cross join (values
  ('Abaji'), ('Bwari'), ('Gwagwalada'), ('Kuje'), ('Kwali'), ('Municipal Area Council (AMAC)')
) as v(lga_name)
where s.code = 'FCT'
on conflict (state_id, name) do nothing;
