package com.example.backend.repository;

import com.example.backend.model.TradeRecord;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface TradeRecordRepository extends JpaRepository<TradeRecord, Long> {

}
