-- Seed placeholder (TIDAK mengarang data resmi). Isi konten via dashboard admin.
insert into school_profile (name, short_name, foundation, principal_name, npsn, nisp, kurikulum, kota, provinsi, postal_code, address, kelurahan, kecamatan)
values ('SMP EMPAT LIMA 3 KEDUNGPRING','SMP453 Kedungpring','Yayasan Pendidikan dan Sosial Al-Ma''arif Nurul Huda Majenang','Drs. H. SAFIUDDIN','20549008','69786845','Kurikulum Merdeka','Lamongan','Jawa Timur','62272','Jl. Raya Waduk Gondang','Majenang','Kedungpring')
on conflict do nothing;
