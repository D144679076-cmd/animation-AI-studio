# Tiến độ kho kiến thức (2026-11-30)

Tổng 297 mục: verified 272, estimate 23, draft 2, stub 0.
Số đang chờ kiểm (`to_verify`, không dùng để vẽ): 140 số trong 65 mục.

## Làm tiếp thế nào
1. Mỗi lượt chat có khoảng 200 lượt tìm web dùng chung → mỗi lượt nâng được ~60–80 mục.
2. Chia mục chưa verified theo thứ tự ưu tiên dưới đây cho agent, dùng `tools/kb_research/BRIEF.md` (ghi rõ: nâng draft/estimate, kiểm `to_verify`, thay nguồn Wikipedia).
3. Trước khi gộp: `tools/kb.py unpack`. Sau mỗi agent: `validate.py <agent> --partial` → `merge.py <agent>` → `quarantine.py` → `restore.py` → `tools/kb.py check`. Xong: `tools/kb.py pack`.
4. Chạy lại `python3 tools/kb_research/make_progress.py` để cập nhật file này.

## Theo nhóm (thứ tự ưu tiên)

| nhóm | tổng | verified | estimate | draft | stub | số chờ kiểm |
|---|---|---|---|---|---|---|
| automotive | 28 | 23 | 5 | 0 | 0 | 0 |
| mechanical | 18 | 12 | 5 | 1 | 0 | 17 |
| core | 93 | 92 | 1 | 0 | 0 | 0 |
| aerospace | 14 | 13 | 1 | 0 | 0 | 5 |
| civil | 14 | 10 | 3 | 1 | 0 | 1 |
| electrical_power | 12 | 12 | 0 | 0 | 0 | 0 |
| rail | 10 | 8 | 2 | 0 | 0 | 10 |
| marine | 9 | 9 | 0 | 0 | 0 | 30 |
| materials_manufacturing | 10 | 10 | 0 | 0 | 0 | 0 |
| chemical_process | 12 | 12 | 0 | 0 | 0 | 2 |
| oil_gas_mining | 9 | 8 | 1 | 0 | 0 | 5 |
| fluid_power | 8 | 6 | 2 | 0 | 0 | 5 |
| electronics | 12 | 12 | 0 | 0 | 0 | 0 |
| nuclear | 10 | 10 | 0 | 0 | 0 | 0 |
| renewable | 9 | 9 | 0 | 0 | 0 | 12 |
| hvac_thermal | 8 | 7 | 1 | 0 | 0 | 26 |
| robotics_control | 8 | 8 | 0 | 0 | 0 | 5 |
| biomedical | 7 | 6 | 1 | 0 | 0 | 13 |
| telecom | 6 | 5 | 1 | 0 | 0 | 9 |

## Mục chưa verified

### automotive

- `automotive/component/carburetor` — estimate
- `automotive/component/cylinder` — estimate
- `automotive/component/flywheel` — estimate
- `automotive/component/piston` — estimate
- `automotive/component/radiator` — estimate

### mechanical

- `mechanical/component/brake` — estimate · 1 số chờ kiểm
- `mechanical/component/clutch` — draft
- `mechanical/component/plain_bearing` — estimate
- `mechanical/component/spring` — estimate
- `mechanical/mechanism/planetary_gear` — estimate · 2 số chờ kiểm
- `mechanical/mechanism/ratchet_pawl` — estimate · 1 số chờ kiểm

### core

- `core/scale/building_storey` — estimate

### aerospace

- `aerospace/component/flaps_slats` — estimate

### civil

- `civil/structure/beam_bridge` — estimate
- `civil/structure/gravity_dam` — estimate
- `civil/structure/high_rise` — estimate
- `civil/structure/tunnel` — draft

### rail

- `rail/machine/diesel_electric_locomotive` — estimate · 4 số chờ kiểm
- `rail/system/railway_signalling` — estimate · 2 số chờ kiểm

### oil_gas_mining

- `oil_gas_mining/machine/pumpjack` — estimate · 2 số chờ kiểm

### fluid_power

- `fluid_power/component/hydraulic_pump` — estimate · 1 số chờ kiểm
- `fluid_power/incident/water_hammer` — estimate · 3 số chờ kiểm

### hvac_thermal

- `hvac_thermal/component/cooling_tower` — estimate · 4 số chờ kiểm

### biomedical

- `biomedical/component/artificial_joint` — estimate · 2 số chờ kiểm

### telecom

- `telecom/system/cell_tower` — estimate · 2 số chờ kiểm

## Mục verified nhưng có số chờ kiểm

- `aerospace/machine/liquid_rocket_engine`: chamber_pressure_typical, hot_gas_sound_speed_min, wall_heat_flux, merlin1d_mass_thrust
- `aerospace/machine/turbojet`: jumo004_diameter
- `biomedical/component/pacemaker`: (ghi chú) tuổi thọ máy có dây thường 5–15 năm: chư
- `biomedical/incident/radiation_overdose_device`: (ghi chú) vụ CT tưới máu não 2009 (Cedars-Sinai, 2, (ghi chú) màu màn hình terminal (VT100, xanh lá) c
- `biomedical/machine/ct_scanner`: (ghi chú) chụp xoắn ốc (helical) và vành trượt sli, (ghi chú) SOMATOM X.ceed lỗ 82 cm: chỉ thấy trong 
- `biomedical/machine/dialysis_machine`: (ghi chú) số lượng sợi trong một quả lọc ('hàng ng, (ghi chú) bơm con lăn, bơm heparin, bẫy khí: mô tả
- `biomedical/machine/mechanical_ventilator`: (ghi chú) mã màu ống oxy (Mỹ xanh lá, ISO trắng) c, (ghi chú) trang FDA 'ventilators' chưa mở; thử ngh
- `biomedical/machine/mri_scanner`: (ghi chú) lỗ 60 cm ở đời cũ / máy 1.5 T thường 60–, (ghi chú) khối lượng heli lỏng và áp suất/thoát kh
- `chemical_process/component/centrifugal_pump`: ansi_pump_flow_head_range
- `chemical_process/component/control_valve`: stroke_length
- `civil/structure/truss_bridge`: depth_to_span
- `fluid_power/system/hydraulic_press`: (ghi chú) Các máy ép rèn lớn hơn hiện nay (Giva ~9
- `hvac_thermal/component/compressor_hvac`: household_reciprocating, rolling_piston_max, screw_range_hp, centrifugal_min_hp
- `hvac_thermal/component/expansion_valve`: alternatives
- `hvac_thermal/incident/boiler_explosion`: steam_expansion_ratio, grover_low_water_cold_feed, massachusetts_rules_1907, national_board_founded, hartford_loop, grover_injured
- `hvac_thermal/machine/heat_pump`: ground_source_best_test_cop, air_conditioner_cop
- `hvac_thermal/machine/steam_boiler`: supercritical_pressure, example_navy_ww2, superheater_gas_temp, materials, efficiency_test_standards
- `hvac_thermal/system/vapor_compression_refrigeration`: ac_cop
- `hvac_thermal/system/ventilation`: current_62_2_formula, hrv_erv_efficiency, stack_effect
- `marine/component/ballast_tank`: free_surface_mitigation, free_surface_scaling
- `marine/component/propeller`: large_two_stroke_rpm_max, cavitation_onset_tip_vortex_first
- `marine/component/rudder`: balanced_rudder_first, turnover_requirement_gt, rudder_area_upper_2_5pct
- `marine/component/ship_hull`: maersk_triple_e_dims, hull_girder_bending
- `marine/incident/capsizing`: estonia_1994_deaths, free_surface_cases, gm_small_angle_validity
- `marine/incident/grounding`: share_of_accidents, ever_given_suez_2021
- `marine/machine/marine_two_stroke_diesel`: slow_speed_class_limit, scavenge_pressure, uniflow_standard_since, rta96c_power
- `marine/structure/container_ship`: panamax_teu, neopanamax_teu, maersk_triple_e, twist_lock_shear, parametric_roll, containers_lost_per_year_2008_2019, service_speed_16_25
- `marine/system/ship_stability`: gm_validity, kg_from_inclining, roll_period_passenger, roll_period_cargo_tanker, sailing_monohull_positive_gz
- `mechanical/component/weld_joint`: single_j_thickness, single_v_upper_limit_wiki, arc_efficiency_absolute, spot_weld_current
- `mechanical/mechanism/belt_chain_drive`: chain_efficiency_max, toothed_belt_chordal_error, bicycle_chain_roller
- `mechanical/mechanism/cam_follower`: motion_laws, engine_cam_dimensions
- `mechanical/mechanism/four_bar_linkage`: coupler_curve
- `mechanical/mechanism/gear_train`: involute_pointed_tip
- `mechanical/mechanism/geneva_drive`: slots_practical, first_film_projector_use
- `oil_gas_mining/structure/offshore_platform`: (ghi chú) Chiều cao tổng của các giàn cố định/tháp, (ghi chú) Dải độ sâu ở vịnh Mexico (BOEM); vùng kh
- `oil_gas_mining/structure/pipeline`: (ghi chú) Dải đường kính ống phổ biến (ngoài 36–42
- `rail/component/rail_track`: uk_sleeper_dims, ballast_depth_hs
- `rail/component/railway_switch`: no26_5_diverging_speed
- `rail/incident/derailment`: lv_hazard_threshold
- `renewable/component/solar_pv_cell`: cell_size_of_jinko_module
- `renewable/component/wind_blade`: lift_to_drag, mass_scaling, glass_fraction_75pct, max_offshore_length_153m, pitch_range
- `renewable/incident/blade_failure`: repair_interval_2_5_years, survival_wind_40_72
- `renewable/machine/hydro_turbine_francis`: baihetan_runner_diameter
- `renewable/machine/wind_turbine`: spacing_in_rotor_diameters, largest_known_turbine
- `renewable/system/solar_farm`: row_pitch_ground_cover_ratio
- `robotics_control/component/encoder`: (ghi chú) pha lệch đúng 90° giữa A và B: datasheet
- `robotics_control/component/servo_motor`: (ghi chú) kích thước vuông của mặt bích SGM7A-08D 
- `robotics_control/machine/industrial_arm`: (ghi chú) chiều dài từng đoạn tay (vai–khuỷu, khuỷ, (ghi chú) tờ rơi IRB 6700 là bản 2013 (đã ngừng bá
- `robotics_control/machine/quadcopter_drone`: (ghi chú) quy định đăng ký ở nước ngoài Mỹ (EU, Vi
- `telecom/component/antenna`: (ghi chú) độ lợi và kích thước ăng-ten chảo / sect
- `telecom/component/optical_fiber`: (ghi chú) lõi 8–10 µm là đường kính lõi, trong khi
- `telecom/machine/communications_satellite`: (ghi chú) vệ tinh thương mại hiện đại (Boeing 702,
- `telecom/structure/submarine_cable`: (ghi chú) độ dày từng lớp (ống đồng, dây thép) tro, (ghi chú) lớp 'ống thép chứa sợi' và 'sợi tẩm nhựa
- `telecom/system/radar`: (ghi chú) từ nguyên 'RAdio Detection And Ranging' , (ghi chú) Chain Home 1938 chỉ có thẻ Wikipedia (ti
