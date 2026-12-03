insert into school_profile (name, short_name, foundation, principal_name, npsn, nisp, kurikulum, kota, provinsi, postal_code, address, kelurahan, kecamatan)
select 'SMP EMPAT LIMA 3 KEDUNGPRING','SMP453 Kedungpring','Yayasan Pendidikan dan Sosial Al-Ma''arif Nurul Huda Majenang','Drs. H. SAFIUDDIN','20549008','69786845','Kurikulum Merdeka','Lamongan','Jawa Timur','62272','Jl. Raya Waduk Gondang','Majenang','Kedungpring'
where not exists (select 1 from school_profile);
